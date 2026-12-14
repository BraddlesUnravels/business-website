import { disposableUnexpectedError } from "../test/fixtures/server-logging/disposable-errors";
import { classifyServerError } from "../src/lib/server/error-handler";

const failure = disposableUnexpectedError();
const classification = classifyServerError(failure);
if (
  classification.errorType !== "Error" ||
  classification.errorCode !== "INTERNAL_ERROR" ||
  JSON.stringify(failure).includes("DISPOSABLE_SECRET_CANARY")
) {
  throw new Error("Disposable error fixture classification failed");
}

const tempDirectory = await Bun.$`mktemp -d`.text();
const temp = tempDirectory.trim();

try {
  for (const name of [
    "src",
    "adapters",
    "public",
    "package.json",
    "bun.lock",
    "vite.config.ts",
    "tsconfig.json",
  ]) {
    const copied = Bun.spawn(["cp", "-R", name, `${temp}/${name}`], {
      cwd: process.cwd(),
    });
    if ((await copied.exited) !== 0) {
      throw new Error(`Failed to copy ${name} for disposable Qwik build`);
    }
  }

  const nodeModules = Bun.spawn([
    "ln",
    "-s",
    `${process.cwd()}/node_modules`,
    `${temp}/node_modules`,
  ]);
  if ((await nodeModules.exited) !== 0) {
    throw new Error("Failed to link node_modules for disposable Qwik build");
  }

  await Bun.$`mkdir -p ${temp}/src/routes/006-unexpected-error ${temp}/src/routes/006-intentional-error ${temp}/src/routes/006-action-error ${temp}/src/routes/006-ssr-error`.quiet();
  await Bun.write(
    `${temp}/src/routes/006-unexpected-error/index.tsx`,
    `import { component$ } from "@builder.io/qwik";
import { routeLoader$ } from "@builder.io/qwik-city";
export const useFailure = routeLoader$(() => {
  throw new Error("QWIK_UNEXPECTED_SECRET_CANARY");
});
export default component$(() => {
  useFailure();
  return <div>disposable unexpected error fixture</div>;
});`,
  );
  await Bun.write(
    `${temp}/src/routes/006-intentional-error/index.tsx`,
    `import { component$ } from "@builder.io/qwik";
import { routeLoader$ } from "@builder.io/qwik-city";
import { ServerError } from "@builder.io/qwik-city/middleware/request-handler";
export const useFailure = routeLoader$(() => {
  throw new ServerError(503, { message: "Intentional disposable fixture" });
});
export default component$(() => {
  useFailure();
  return <div>disposable intentional error fixture</div>;
});`,
  );
  await Bun.write(
    `${temp}/src/routes/006-action-error/index.tsx`,
    `import { component$ } from "@builder.io/qwik";
import { routeAction$, Form } from "@builder.io/qwik-city";
export const useFailure = routeAction$(() => {
  throw new Error("QWIK_ACTION_SECRET_CANARY");
});
export default component$(() => {
  const action = useFailure();
  return <Form action={action}><button type="submit">fail</button></Form>;
});`,
  );
  await Bun.write(
    `${temp}/src/routes/006-ssr-error/index.tsx`,
    `import { component$ } from "@builder.io/qwik";
export default component$(() => {
  throw new Error("QWIK_SSR_SECRET_CANARY");
});`,
  );

  const build = Bun.spawn(["bun", "run", "build.docker"], {
    cwd: temp,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [buildExit, buildOut, buildErr] = await Promise.all([
    build.exited,
    new Response(build.stdout).text(),
    new Response(build.stderr).text(),
  ]);
  if (buildExit !== 0) {
    throw new Error(`Disposable Qwik build failed: ${buildOut}${buildErr}`);
  }

  const port = 4340 + Math.floor(Math.random() * 100);
  const server = Bun.spawn(["bun", "server/entry.bun.js"], {
    cwd: temp,
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
    stdout: "pipe",
    stderr: "pipe",
  });

  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.status >= 100 && response.status <= 599) {
        ready = true;
        break;
      }
    } catch {
      await Bun.sleep(100);
    }
  }
  if (!ready) throw new Error("Disposable Qwik server did not become ready");

  const unexpected = await fetch(
    `http://127.0.0.1:${port}/006-unexpected-error`,
  );
  const unexpectedBody = await unexpected.text();
  if (unexpected.status !== 500) {
    throw new Error(
      `Unexpected fixture returned ${unexpected.status}, expected 500`,
    );
  }
  if (unexpectedBody.includes("QWIK_UNEXPECTED_SECRET_CANARY")) {
    throw new Error("Unexpected fixture response exposed the secret canary");
  }

  const intentional = await fetch(
    `http://127.0.0.1:${port}/006-intentional-error`,
  );
  const intentionalBody = await intentional.text();
  if (intentional.status !== 503) {
    throw new Error(
      `Intentional fixture returned ${intentional.status}, expected 503`,
    );
  }
  if (!intentionalBody.includes("Intentional disposable fixture")) {
    throw new Error(
      "Intentional fixture did not preserve its ServerError payload",
    );
  }

  let ssrStatus: number | undefined;
  let ssrBody = "";
  let ssrPostCommit = false;
  try {
    const ssr = await fetch(`http://127.0.0.1:${port}/006-ssr-error`);
    ssrStatus = ssr.status;
    ssrBody = await ssr.text();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "ECONNRESET" || error.message.includes("ECONNRESET"))
    ) {
      ssrPostCommit = true;
    } else {
      throw error;
    }
  }
  if (ssrStatus === 200) {
    ssrPostCommit = true;
  }
  if (!ssrPostCommit && ssrStatus !== 500) {
    throw new Error(`SSR fixture returned ${ssrStatus}, expected 500`);
  }
  if (ssrBody.includes("QWIK_SSR_SECRET_CANARY")) {
    throw new Error("SSR fixture response exposed the secret canary");
  }

  const actionGet = await fetch(`http://127.0.0.1:${port}/006-action-error`);
  const actionHtml = await actionGet.text();
  const actionMatch = actionHtml.match(/[?&]qaction=([^"&\s]+)/);
  if (!actionMatch) {
    throw new Error("Could not derive a disposable routeAction qaction ID");
  }
  const actionId = decodeURIComponent(actionMatch[1]);
  const actionResponse = await fetch(
    `http://127.0.0.1:${port}/006-action-error?qaction=${encodeURIComponent(actionId)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Origin: `http://127.0.0.1:${port}`,
      },
      body: "",
    },
  );
  const actionBody = await actionResponse.text();
  if (actionResponse.status !== 500) {
    throw new Error(
      `Action fixture returned ${actionResponse.status}, expected 500`,
    );
  }
  if (actionBody.includes("QWIK_ACTION_SECRET_CANARY")) {
    throw new Error("Action fixture response exposed the secret canary");
  }

  server.kill();
  await server.exited;
  const stdout = await new Response(server.stdout).text();
  const records = stdout
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  const errorRecords = records.filter(
    (record) => record.event === "server.error",
  );
  const httpRecords = records.filter(
    (record) => record.event === "http.request",
  );
  if (
    stdout.includes("QWIK_UNEXPECTED_SECRET_CANARY") ||
    stdout.includes("QWIK_ACTION_SECRET_CANARY") ||
    stdout.includes("QWIK_SSR_SECRET_CANARY") ||
    stdout.includes("Intentional disposable fixture")
  ) {
    throw new Error("Disposable fixture output exposed sensitive fixture text");
  }
  const statuses = httpRecords
    .map((record) => (record.context as Record<string, unknown>).status_code)
    .filter((status): status is number => typeof status === "number");
  if (!statuses.includes(500) || !statuses.includes(503)) {
    throw new Error("Controlled fixture HTTP statuses were not correlated");
  }
  const fiveHundreds = httpRecords.filter((record) => {
    const context = record.context as Record<string, unknown>;
    return context.status_code === 500;
  });
  if (fiveHundreds.length !== 2) {
    throw new Error(
      `Expected two pre-commit 500 HTTP outcomes (loader/action), got ${fiveHundreds.length}`,
    );
  }
  const fiveHundredIds = new Set(
    fiveHundreds.map(
      (record) => (record.context as Record<string, unknown>).request_id,
    ),
  );
  const errorIds = new Set(
    errorRecords.map(
      (record) => (record.context as Record<string, unknown>).request_id,
    ),
  );
  if (fiveHundredIds.size !== 2) {
    throw new Error("Controlled failure request IDs were not unique");
  }
  for (const id of fiveHundredIds) {
    if (!errorIds.has(id)) {
      throw new Error(
        "Controlled 500 and server.error IDs were not correlated",
      );
    }
  }
  if (!ssrPostCommit) {
    throw new Error(
      "SSR fixture did not demonstrate the accepted post-commit limitation",
    );
  }
  const postCommit200Ids = httpRecords
    .filter((record) => {
      const context = record.context as Record<string, unknown>;
      return context.status_code === 200;
    })
    .map((record) => (record.context as Record<string, unknown>).request_id);
  if (!postCommit200Ids.some((id) => errorIds.has(id as unknown as string))) {
    throw new Error(
      "Render-time SSR server.error was not correlated to its HTTP outcome",
    );
  }
  const intentional503 = httpRecords.find((record) => {
    const context = record.context as Record<string, unknown>;
    return context.status_code === 503;
  });
  if (intentional503) {
    const id = (intentional503.context as Record<string, unknown>).request_id;
    if (errorIds.has(id as unknown as string)) {
      throw new Error("Intentional ServerError emitted a server.error event");
    }
  }
  if (intentionalBody.includes("SECRET_CANARY")) {
    throw new Error("Intentional fixture response exposed a secret canary");
  }
} finally {
  await Bun.$`rm -rf ${temp}`.quiet();
}

console.log(
  "controlled Qwik unexpected and intentional runtime fixtures passed",
);
