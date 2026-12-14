import { assertValidServerLogRecord } from "./server-logging-schema";

const entry = "server/entry.bun.js";
const file = Bun.file(entry);
if (!(await file.exists())) throw new Error("Built server entry is missing");

const packageJson = await Bun.file("package.json").json();
if (!packageJson.dependencies?.pino)
  throw new Error("Pino is missing from production dependencies");
if (!packageJson.devDependencies?.["pino-pretty"]) {
  throw new Error("pino-pretty is missing from development dependencies");
}
if (!packageJson.scripts?.["serve:pretty"]?.includes("pino-pretty")) {
  throw new Error("Local pretty serve command is missing");
}

const localPort = 4320 + Math.floor(Math.random() * 100);
const server = Bun.spawn(["bun", "server/entry.bun.js"], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: String(localPort), HOST: "127.0.0.1" },
  stdout: "pipe",
  stderr: "pipe",
});

const pretty = Bun.spawn(
  ["./node_modules/.bin/pino-pretty", "--messageKey", "message"],
  {
    cwd: process.cwd(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  },
);

const pump = (async () => {
  const rawChunks: string[] = [];
  const decoder = new TextDecoder();
  try {
    for await (const chunk of server.stdout) {
      rawChunks.push(decoder.decode(chunk, { stream: true }));
      pretty.stdin.write(chunk);
    }
  } finally {
    pretty.stdin.end();
  }
  rawChunks.push(decoder.decode());
  return rawChunks.join("");
})();

let ready = false;
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    const response = await fetch(`http://127.0.0.1:${localPort}/health`);
    if (response.status === 200) {
      ready = true;
      break;
    }
  } catch {
    await Bun.sleep(100);
  }
}
if (!ready) throw new Error("Local formatted server did not become ready");

const page = await fetch(`http://127.0.0.1:${localPort}/`);
if (page.status !== 200)
  throw new Error("Local formatted page returned wrong status");

server.kill();
await server.exited;
const rawStdout = await pump;
const localRecords = rawStdout
  .split("\n")
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line) as Record<string, unknown>);
for (const [index, record] of localRecords.entries()) {
  assertValidServerLogRecord(record, `built runtime record ${index + 1}`);
}
const [prettyStdout, prettyStderr, prettyExit] = await Promise.all([
  new Response(pretty.stdout).text(),
  new Response(pretty.stderr).text(),
  pretty.exited,
]);
if (prettyExit !== 0) {
  throw new Error(`Pino Pretty exited ${prettyExit}: ${prettyStderr}`);
}
if (
  !prettyStdout.includes("Server started") ||
  !prettyStdout.includes("HTTP request handled") ||
  !prettyStdout.includes("request_id") ||
  !prettyStdout.includes("duration_ms")
) {
  throw new Error("Pino Pretty output lost schema fields or messages");
}
if (!/INFO|info/i.test(prettyStdout)) {
  throw new Error("Pino Pretty output lost output levels");
}

const tempDirectory = await Bun.$`mktemp -d`.text();
const temp = tempDirectory.trim();
try {
  for (const name of ["package.json", "bun.lock", "server", "dist", "public"]) {
    const copied = Bun.spawn(["cp", "-R", name, `${temp}/${name}`], {
      cwd: process.cwd(),
    });
    if ((await copied.exited) !== 0) {
      throw new Error(`Failed to copy ${name} for production-only install`);
    }
  }

  const install = Bun.spawn(
    ["bun", "install", "--production", "--frozen-lockfile", "--ignore-scripts"],
    { cwd: temp, stdout: "pipe", stderr: "pipe" },
  );
  const [installExit, installOut, installErr] = await Promise.all([
    install.exited,
    new Response(install.stdout).text(),
    new Response(install.stderr).text(),
  ]);
  if (installExit !== 0) {
    throw new Error(
      `Production-only install failed: ${installOut}${installErr}`,
    );
  }
  const prettyDirectory = Bun.spawn([
    "test",
    "-d",
    `${temp}/node_modules/pino-pretty`,
  ]);
  if ((await prettyDirectory.exited) === 0) {
    throw new Error(
      "pino-pretty was installed in the production-only environment",
    );
  }
  const pinoDirectory = Bun.spawn(["test", "-d", `${temp}/node_modules/pino`]);
  if ((await pinoDirectory.exited) !== 0) {
    throw new Error("Pino was absent from the production-only environment");
  }

  const productionPort = 4330 + Math.floor(Math.random() * 100);
  const production = Bun.spawn(["bun", "server/entry.bun.js"], {
    cwd: temp,
    env: {
      ...process.env,
      PORT: String(productionPort),
      HOST: "127.0.0.1",
    },
    stdout: "pipe",
    stderr: "pipe",
  });

  let productionReady = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${productionPort}/health`);
      if (response.status === 200) {
        productionReady = true;
        break;
      }
    } catch {
      await Bun.sleep(100);
    }
  }
  if (!productionReady) throw new Error("Production-only server did not serve");
  production.kill();
  await production.exited;
  const productionStdout = await new Response(production.stdout).text();
  const records = productionStdout
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  for (const [index, record] of records.entries()) {
    assertValidServerLogRecord(
      record,
      `production-only built runtime record ${index + 1}`,
    );
  }
  if (!records.some((record) => record.event === "server.started")) {
    throw new Error("Production-only server did not emit JSON startup output");
  }
  if (!records.some((record) => record.event === "http.request")) {
    throw new Error("Production-only server did not emit JSON HTTP output");
  }
} finally {
  await Bun.$`rm -rf ${temp}`.quiet();
}

console.log(
  "server logging output, pretty formatting, and production-only install passed",
);
