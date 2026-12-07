import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer as createHttpServer, get as httpGet } from "node:http";
import { connect, createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { expect, test } from "@playwright/test";
import { isolationCommand } from "./theme-demo-unconfigured-isolation";

const port = 4178;
const origin = `http://127.0.0.1:${port}`;
let server: ChildProcess | undefined;
let serverClosed: Promise<void> | undefined;
let isolated: string | undefined;
let nextRequest = 0;
let blockedRedirects = 0;
const pending = new Map<
  number,
  {
    resolve: (response: TransportResponse) => void;
    reject: (error: Error) => void;
  }
>();

type TransportResponse = {
  id: number;
  status: number;
  headers: Record<string, string>;
  body: string;
  error?: string;
};

const isolation = isolationCommand();

async function assertSandboxDeniesConnections() {
  const probe = createServer((socket) => socket.destroy());
  await new Promise<void>((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  try {
    const address = probe.address();
    if (!address || typeof address === "string")
      throw new Error("Cannot establish sandbox probe");
    await new Promise<void>((resolve, reject) => {
      const control = connect(address.port, "127.0.0.1");
      control.once("connect", () => {
        control.destroy();
        resolve();
      });
      control.once("error", reject);
    });
    const check = spawnSync(
      isolation.executable,
      [
        ...isolation.args,
        process.execPath,
        "-e",
        `const s=require("node:net").connect(${address.port},"127.0.0.1");
         s.on("connect",()=>process.exit(1));
         s.on("error",e=>{
           if(!["EPERM","EACCES","ECONNREFUSED","ENETUNREACH"].includes(e.code))process.exit(2);
           process.stdout.write("network-denied:"+e.code,()=>process.exit(0));
         });
         setTimeout(()=>process.exit(3),2000);`,
      ],
      { env: { PATH: process.env.PATH }, timeout: 5_000 },
    );
    if (
      check.error ||
      check.status !== 0 ||
      !/^network-denied:(EPERM|EACCES|ECONNREFUSED|ENETUNREACH)$/.test(
        check.stdout?.toString() ?? "",
      )
    )
      throw new Error("Cannot verify outbound network isolation");
  } finally {
    await new Promise<void>((resolve, reject) => {
      probe.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test.beforeAll(async () => {
  test.setTimeout(300_000);
  await assertSandboxDeniesConnections();

  // Build only an allowlisted snapshot. No .env file, symlink or inherited
  // environment can supply demo settings to either build or runtime.
  const root = process.cwd();
  isolated = mkdtempSync(join(tmpdir(), "theme-demo-build-"));
  const home = join(isolated, "home");
  mkdirSync(home);
  for (const entry of [
    "src",
    "public",
    "adapters",
    "package.json",
    "bun.lock",
    "tsconfig.json",
    "vite.config.ts",
  ]) {
    cpSync(join(root, entry), join(isolated, entry), {
      recursive: true,
      filter: (source) => {
        if (basename(source).startsWith(".env")) return false;
        if (lstatSync(source).isSymbolicLink())
          throw new Error("Cannot safely isolate a symlinked build input");
        return true;
      },
    });
  }
  symlinkSync(
    join(root, "node_modules"),
    join(isolated, "node_modules"),
    "dir",
  );
  if (!process.env.PATH) throw new Error("A toolchain PATH is required");
  const env = {
    PATH: process.env.PATH,
    HOME: home,
    TMPDIR: isolated,
    HOST: "127.0.0.1",
    PORT: String(port),
  };
  const build = spawnSync(
    isolation.executable,
    [...isolation.args, "bun", "run", "build.docker"],
    {
      cwd: isolated,
      env,
      stdio: "ignore",
      timeout: 240_000,
    },
  );
  if (build.error || build.status !== 0)
    throw new Error("Isolated unconfigured build failed");

  // Capture the built production Bun handler, but never open a TCP or Unix
  // listener. Requests travel over the private parent/child IPC channel.
  const transport = join(isolated, "test-transport.mjs");
  writeFileSync(
    transport,
    `let handler;
     Bun.serve = options => { if (handler) throw Error("Multiple handlers"); handler = options.fetch; return {}; };
     await import("./server/entry.bun.js");
     if (typeof handler !== "function" || !process.send) throw Error("Transport unavailable");
     process.send({ ready: true });
     process.on("message", async message => {
       try {
         const init = { method: message.method, headers: message.headers };
         if (message.body !== null) init.body = Buffer.from(message.body, "base64");
         const response = await handler(new Request(message.url, init));
         const headers = Object.fromEntries(response.headers.entries());
         const body = response.status >= 300 && response.status < 400
           ? "" : Buffer.from(await response.arrayBuffer()).toString("base64");
         process.send({ id: message.id, status: response.status, headers, body });
       } catch (error) {
         process.send({ id: message.id, error: String(error) });
       }
     });`,
  );
  server = spawn(isolation.executable, [...isolation.args, "bun", transport], {
    cwd: isolated,
    env,
    stdio: ["ignore", "ignore", "ignore", "ipc"],
  });
  serverClosed = new Promise<void>((resolve) => {
    server?.once("close", () => resolve());
  });
  server.once("error", () => {});
  if (!server.pid)
    throw new Error("Isolated unconfigured server did not start");
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Isolated transport did not become ready")),
      30_000,
    );
    server?.on(
      "message",
      (message: TransportResponse & { ready?: boolean }) => {
        if (message.ready) {
          clearTimeout(timeout);
          resolve();
          return;
        }
        const request = pending.get(message.id);
        if (!request) return;
        pending.delete(message.id);
        if (message.error) request.reject(new Error(message.error));
        else request.resolve(message);
      },
    );
    server?.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
      for (const request of pending.values()) request.reject(error);
      pending.clear();
    });
    server?.once("exit", () => {
      clearTimeout(timeout);
      const error = new Error("Isolated transport exited");
      reject(error);
      for (const request of pending.values()) request.reject(error);
      pending.clear();
    });
  });
});

test.afterAll(async () => {
  if (server?.pid && server.exitCode === null && server.signalCode === null) {
    server.kill("SIGTERM");
  }
  // Wait for process exit and closed IPC handles, including any inherited by
  // an isolation launcher, before deleting the owned build.
  if (serverClosed) {
    let timeout: ReturnType<typeof setTimeout>;
    try {
      await Promise.race([
        serverClosed,
        new Promise((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error("Isolated server did not stop")),
            5_000,
          );
        }),
      ]);
    } finally {
      clearTimeout(timeout!);
    }
  }
  // Only this run's mkdtemp allocation is removed, and only after server exit.
  if (isolated) rmSync(isolated, { recursive: true, force: true });
});

test.beforeEach(async ({ context }) => {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    try {
      if (!server?.connected) throw new Error("Isolated transport unavailable");
      const request = route.request();
      const body = request.postDataBuffer();
      const id = ++nextRequest;
      const response = await new Promise<TransportResponse>(
        (resolve, reject) => {
          pending.set(id, { resolve, reject });
          server?.send(
            {
              id,
              url: url.href,
              method: request.method(),
              headers: request.headers(),
              body: body === null ? null : body.toString("base64"),
            },
            (error) => {
              if (error) {
                pending.delete(id);
                reject(error);
              }
            },
          );
        },
      );
      if (response.status >= 300 && response.status < 400) {
        blockedRedirects++;
        return route.abort("blockedbyclient");
      }
      return route.fulfill({
        status: response.status,
        headers: response.headers,
        body: Buffer.from(response.body, "base64"),
      });
    } catch (error) {
      await route.abort();
      throw error;
    }
  });
});

for (const activation of ["keyboard", "touch"] as const) {
  test.describe(`${activation} demo access`, () => {
    test.use({
      viewport: { width: 390, height: 844 },
      hasTouch: activation === "touch",
    });

    test("shows the existing unavailable dialog on 503", async ({ page }) => {
      await page.goto("/projects/access-control-demo");
      const response = page.waitForResponse(
        (result) =>
          new URL(result.url()).searchParams.has("qaction") &&
          result.request().method() === "POST",
      );
      const button = page.getByRole("button", { name: "Try demo" });
      if (activation === "touch") await button.tap();
      else {
        await button.focus();
        await page.keyboard.press("Enter");
      }
      expect((await response).status()).toBe(503);
      const dialog = page.getByRole("alertdialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText(
        "The live demo is unavailable right now. Please try again later.",
      );
      const close = dialog.getByRole("button", { name: "Close" });
      if (activation === "touch") await close.tap();
      else await close.press("Enter");
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(/\/projects\/access-control-demo/);
    });
  });
}

test("isolates a replaced listener and blocks redirects", async ({
  page,
  context,
}) => {
  let rivalRequests = 0;
  let destinationRequests = 0;
  const destination = createHttpServer((_request, response) => {
    destinationRequests++;
    response.end("controlled destination");
  });
  const owned = createHttpServer((_request, response) => response.end("owned"));
  const rival = createHttpServer((_request, response) => {
    rivalRequests++;
    const address = destination.address();
    if (!address || typeof address === "string")
      throw new Error("Controlled destination unavailable");
    response.writeHead(302, {
      location: `http://127.0.0.1:${address.port}/outside`,
    });
    response.end();
  });
  const listen = (
    server: ReturnType<typeof createHttpServer>,
    number: number,
  ) =>
    new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(number, "127.0.0.1", resolve);
    });
  const close = (server: ReturnType<typeof createHttpServer>) =>
    new Promise<void>((resolve, reject) => {
      if (!server.listening) return resolve();
      server.close((error) => (error ? reject(error) : resolve()));
    });
  try {
    await listen(destination, 0);
    await listen(owned, port);
    await close(owned);
    await listen(rival, port);

    // Prove the rival really redirects; Node's HTTP client does not follow it.
    const control = await new Promise<number | undefined>((resolve, reject) => {
      httpGet(`${origin}/health`, (response) => {
        response.resume();
        resolve(response.statusCode);
      }).once("error", reject);
    });
    expect(control).toBe(302);
    expect(rivalRequests).toBe(1);
    expect(destinationRequests).toBe(0);
    rivalRequests = 0;

    // The real handler's canonical 301 must never reach the browser.
    const before = blockedRedirects;
    await expect(page.goto("/projects/access-control-demo/")).rejects.toThrow();
    expect(blockedRedirects).toBeGreaterThan(before);
    await page.close();
    const isolatedPage = await context.newPage();
    expect(
      (await isolatedPage.goto("/projects/access-control-demo"))?.status(),
    ).toBe(200);
    expect(rivalRequests).toBe(0);
    expect(destinationRequests).toBe(0);

    // Remove interception entirely to verify the browser's own sandbox is
    // enforced, independently of Playwright's redirect-routing behaviour.
    await context.unrouteAll({ behavior: "wait" });
    const reached = await isolatedPage.evaluate(async (target) => {
      try {
        await fetch(target, { signal: AbortSignal.timeout(3_000) });
        return true;
      } catch {
        return false;
      }
    }, `${origin}/health`);
    expect(reached).toBe(false);
    expect(rivalRequests).toBe(0);
    expect(destinationRequests).toBe(0);
    console.log(
      JSON.stringify({
        controlStatus: control,
        blockedRedirects: blockedRedirects - before,
        rivalRequests,
        destinationRequests,
        directBrowserConnectionBlocked: !reached,
      }),
    );
  } finally {
    await close(rival);
    await close(owned);
    await close(destination);
  }
});
