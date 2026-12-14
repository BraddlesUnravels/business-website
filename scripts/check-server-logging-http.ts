import { readdir } from "node:fs/promises";
import { request as httpRequest } from "node:http";

const port = 4317 + Math.floor(Math.random() * 100);
const server = Bun.spawn(["bun", "server/entry.bun.js"], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
  stdout: "pipe",
  stderr: "pipe",
});
const observedStatuses: number[] = [];
let healthRangeIndex = -1;
let mediaRangeIndex = -1;
const staticChecks: { index: number; status: number; label: string }[] = [];

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      if (response.status === 200) {
        observedStatuses.push(response.status);
        ready = true;
        break;
      }
    } catch {
      await Bun.sleep(100);
    }
  }
  if (!ready) throw new Error("Built Bun server did not become ready");

  const paths = ["/", "/health", "/missing-route", "/favicon.ico"];
  for (const path of paths) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    if (response.status < 100 || response.status > 599) {
      throw new Error(`Invalid status for ${path}`);
    }
    observedStatuses.push(response.status);
  }

  const head = await fetch(`http://127.0.0.1:${port}/health`, {
    method: "HEAD",
  });
  if (head.status !== 200)
    throw new Error("Health HEAD returned the wrong status");
  observedStatuses.push(head.status);

  const healthRange = await fetch(`http://127.0.0.1:${port}/health`, {
    headers: { Range: "bytes=0-0" },
  });
  if (healthRange.status !== 200) {
    throw new Error(
      `Health range returned ${healthRange.status}, expected 200`,
    );
  }
  healthRangeIndex = observedStatuses.length;
  observedStatuses.push(healthRange.status);

  const mediaName = (await readdir("dist/assets")).find((name) =>
    /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.mp4$/.test(name),
  );
  if (!mediaName) throw new Error("Built media fixture is missing");
  const range = await fetch(`http://127.0.0.1:${port}/assets/${mediaName}`, {
    headers: { Range: "bytes=0-0" },
  });
  if (range.status !== 206 || !range.headers.get("content-range")) {
    throw new Error(`Media range returned ${range.status}, expected 206`);
  }
  mediaRangeIndex = observedStatuses.length;
  observedStatuses.push(range.status);

  const icon = new Uint8Array(await Bun.file("dist/favicon.ico").arrayBuffer());
  for (const [label, headers, expectedStatus, expectedBody] of [
    ["static range", { Range: "bytes=0-0" }, 206, icon.slice(0, 1)],
    [
      "static unsatisfiable range",
      { Range: `bytes=${icon.length}-` },
      416,
      new Uint8Array(),
    ],
    [
      "static If-Range",
      { Range: "bytes=0-0", "If-Range": '"stale"' },
      200,
      icon,
    ],
    ["static suffix range", { Range: "bytes=-2" }, 206, icon.slice(-2)],
    ["static malformed range", { Range: "bytes=8-2" }, 200, icon],
    ["static no range", {}, 200, icon],
  ] as const) {
    const response = await fetch(`http://127.0.0.1:${port}/favicon.ico`, {
      headers,
    });
    const body = new Uint8Array(await response.arrayBuffer());
    if (
      response.status !== expectedStatus ||
      !Buffer.from(body).equals(Buffer.from(expectedBody))
    ) {
      throw new Error(`${label} status or body mismatch`);
    }
    if (
      label === "static range" &&
      response.headers.get("content-range") !== `bytes 0-0/${icon.length}`
    ) {
      throw new Error("Static partial response has incorrect Content-Range");
    }
    if (
      expectedStatus === 416 &&
      response.headers.get("content-range") !== `bytes */${icon.length}`
    ) {
      throw new Error(
        "Static unsatisfiable response has incorrect Content-Range",
      );
    }
    staticChecks.push({
      index: observedStatuses.length,
      status: expectedStatus,
      label,
    });
    observedStatuses.push(response.status);
  }

  const gzipName = (await readdir("server/gzip/build")).find((name) =>
    name.endsWith(".js.gz"),
  );
  if (!gzipName) throw new Error("Built compressed static fixture is missing");
  const gzipBytes = new Uint8Array(
    await Bun.file(`server/gzip/build/${gzipName}`).arrayBuffer(),
  );
  const gzipRange = await new Promise<{
    status: number | undefined;
    contentRange: string | undefined;
    encoding: string | undefined;
    body: Buffer;
  }>((resolve, reject) => {
    const request = httpRequest(
      {
        hostname: "127.0.0.1",
        port,
        path: `/build/${gzipName.slice(0, -3)}`,
        headers: { Range: "bytes=0-10", "Accept-Encoding": "gzip" },
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("error", reject);
        response.on("end", () =>
          resolve({
            status: response.statusCode,
            contentRange: response.headers["content-range"],
            encoding: response.headers["content-encoding"],
            body: Buffer.concat(chunks),
          }),
        );
      },
    );
    request.on("error", reject);
    request.end();
  });
  if (
    gzipRange.status !== 206 ||
    gzipRange.encoding !== "gzip" ||
    gzipRange.contentRange !== `bytes 0-10/${gzipBytes.length}` ||
    !gzipRange.body.equals(Buffer.from(gzipBytes.slice(0, 11)))
  ) {
    throw new Error("Compressed static range status, headers or body mismatch");
  }
  staticChecks.push({
    index: observedStatuses.length,
    status: 206,
    label: "compressed static range",
  });
  observedStatuses.push(gzipRange.status);

  const concurrentCanary = "HTTP_SECRET_CANARY";
  const concurrent = await Promise.all([
    fetch(`http://127.0.0.1:${port}/health?probe=${concurrentCanary}`),
    fetch(`http://127.0.0.1:${port}/missing-${concurrentCanary}`),
  ]);
  observedStatuses.push(...concurrent.map((response) => response.status));

  const tempDirectory = await Bun.$`mktemp -d`.text();
  const temp = tempDirectory.trim();
  let overlapServer: Bun.Subprocess | undefined;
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
        throw new Error(`Failed to copy ${name} for overlap fixture`);
      }
    }
    const nodeModules = Bun.spawn([
      "ln",
      "-s",
      `${process.cwd()}/node_modules`,
      `${temp}/node_modules`,
    ]);
    if ((await nodeModules.exited) !== 0) {
      throw new Error("Failed to link overlap fixture dependencies");
    }
    await Bun.$`mkdir -p ${temp}/src/routes/006-delay-slow ${temp}/src/routes/006-delay-fast`.quiet();
    await Bun.write(
      `${temp}/src/routes/006-delay-slow/index.tsx`,
      `import { component$ } from "@builder.io/qwik";
import { routeLoader$ } from "@builder.io/qwik-city";
export const useSlow = routeLoader$(async () => {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return { route: "slow" };
});
export default component$(() => { useSlow(); return <div>slow</div>; });`,
    );
    await Bun.write(
      `${temp}/src/routes/006-delay-fast/index.tsx`,
      `import { component$ } from "@builder.io/qwik";
import { routeLoader$ } from "@builder.io/qwik-city";
export const useFast = routeLoader$(async () => {
  await new Promise((resolve) => setTimeout(resolve, 20));
  return { route: "fast" };
});
export default component$(() => { useFast(); return <div>fast</div>; });`,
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
      throw new Error(`Overlap fixture build failed: ${buildOut}${buildErr}`);
    }

    const overlapPort = 4360 + Math.floor(Math.random() * 100);
    overlapServer = Bun.spawn(["bun", "server/entry.bun.js"], {
      cwd: temp,
      env: {
        ...process.env,
        PORT: String(overlapPort),
        HOST: "127.0.0.1",
      },
      stdout: "pipe",
      stderr: "pipe",
    });
    let overlapReady = false;
    for (let attempt = 0; attempt < 50; attempt += 1) {
      try {
        const response = await fetch(`http://127.0.0.1:${overlapPort}/health`);
        if (response.status === 200) {
          overlapReady = true;
          break;
        }
      } catch {
        await Bun.sleep(100);
      }
    }
    if (!overlapReady) throw new Error("Overlap fixture did not become ready");

    const completionOrder: string[] = [];
    const slowPromise = fetch(
      `http://127.0.0.1:${overlapPort}/006-delay-slow`,
    ).then((response) => {
      completionOrder.push("slow");
      return response;
    });
    await Bun.sleep(10);
    const fastPromise = fetch(
      `http://127.0.0.1:${overlapPort}/006-delay-fast`,
    ).then((response) => {
      completionOrder.push("fast");
      return response;
    });
    const [slowResponse, fastResponse] = await Promise.all([
      slowPromise,
      fastPromise,
    ]);
    if (slowResponse.status !== 200 || fastResponse.status !== 200) {
      throw new Error("Overlap fixture returned a non-success status");
    }
    if (completionOrder[0] !== "fast" || completionOrder[1] !== "slow") {
      throw new Error(
        `Overlap completion order was ${completionOrder.join(",")}, expected fast,slow`,
      );
    }

    overlapServer.kill();
    await overlapServer.exited;
    if (
      typeof overlapServer.stdout === "number" ||
      overlapServer.stdout === undefined
    ) {
      throw new Error("Overlap fixture stdout is not readable");
    }
    const overlapStdout = await new Response(overlapServer.stdout).text();
    const overlapRecords = overlapStdout
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line) as Record<string, unknown>)
      .filter((record) => record.event === "http.request");
    const fastRecord = overlapRecords.find(
      (record) =>
        (record.context as Record<string, unknown>).route === "fixture_fast",
    );
    const slowRecord = overlapRecords.find(
      (record) =>
        (record.context as Record<string, unknown>).route === "fixture_slow",
    );
    if (!fastRecord || !slowRecord) {
      throw new Error("Overlap fixture HTTP outcomes were missing");
    }
    const fastContext = fastRecord.context as Record<string, unknown>;
    const slowContext = slowRecord.context as Record<string, unknown>;
    if (fastContext.request_id === slowContext.request_id) {
      throw new Error("Overlap fixture reused a request ID");
    }
    const fastDuration = fastContext.duration_ms as number;
    const slowDuration = slowContext.duration_ms as number;
    if (fastDuration < 15 || fastDuration > 200) {
      throw new Error(`Fast duration bound failed: ${fastDuration}`);
    }
    if (slowDuration < 100 || slowDuration > 500) {
      throw new Error(`Slow duration bound failed: ${slowDuration}`);
    }
    if (slowDuration <= fastDuration) {
      throw new Error("Slow request duration did not exceed fast duration");
    }
  } finally {
    if (overlapServer) {
      overlapServer.kill();
      await overlapServer.exited;
    }
    await Bun.$`rm -rf ${temp}`.quiet();
  }
} finally {
  server.kill();
  await server.exited;
}

const stdout = await new Response(server.stdout).text();
const records = stdout
  .split("\n")
  .filter((line) => line.trim().length > 0)
  .map((line) => JSON.parse(line) as Record<string, unknown>);

const httpRecords = records.filter((record) => record.event === "http.request");
if (httpRecords.length !== observedStatuses.length) {
  throw new Error(
    `Expected exactly ${observedStatuses.length} HTTP outcome records, got ${httpRecords.length}`,
  );
}

for (const [index, expectedStatus, label] of [
  [healthRangeIndex, 200, "health range"],
  [mediaRangeIndex, 206, "media range"],
  ...staticChecks.map(
    ({ index, status, label }) => [index, status, label] as const,
  ),
] as const) {
  const record = httpRecords[index];
  const context = record?.context as Record<string, unknown> | undefined;
  if (
    context?.status_code !== expectedStatus ||
    context.method !== "GET" ||
    record?.level !== "info"
  ) {
    throw new Error(
      `${label} HTTP outcome did not record ${expectedStatus} at info level`,
    );
  }
}

for (const record of httpRecords) {
  if (record.level !== "info" && record.level !== "error") {
    throw new Error("HTTP outcome has an invalid level");
  }
  const context = record.context as Record<string, unknown>;
  if (
    typeof context.request_id !== "string" ||
    typeof context.method !== "string" ||
    typeof context.route !== "string" ||
    typeof context.duration_ms !== "number" ||
    !Number.isFinite(context.duration_ms) ||
    context.duration_ms < 0
  ) {
    throw new Error(
      "HTTP outcome has missing or invalid correlation/timing fields",
    );
  }
  if (context.outcome === "response_returned") {
    if (
      typeof context.status_code !== "number" ||
      context.status_code < 100 ||
      context.status_code > 599
    ) {
      throw new Error("Returned HTTP outcome has an invalid status");
    }
  }
  if (
    typeof context.status_code === "number" &&
    context.status_code >= 500 &&
    record.level !== "error"
  ) {
    throw new Error("A 5xx HTTP outcome was not logged at error level");
  }
}

if (stdout.includes("HTTP_SECRET_CANARY")) {
  throw new Error("HTTP output exposed the disposable secret canary");
}

const ids = httpRecords.map(
  (record) => (record.context as Record<string, unknown>).request_id,
);
const distinctIds = new Set(ids);
if (distinctIds.size !== ids.length) {
  throw new Error("HTTP harness observed an unexpected request-ID reuse");
}

const loggedStatuses = httpRecords
  .map((record) => (record.context as Record<string, unknown>).status_code)
  .filter((status): status is number => typeof status === "number")
  .sort((left, right) => left - right);
const expectedStatuses = [...observedStatuses].sort(
  (left, right) => left - right,
);
if (JSON.stringify(loggedStatuses) !== JSON.stringify(expectedStatuses)) {
  throw new Error(
    `Logged status multiset mismatch: ${JSON.stringify(loggedStatuses)} != ${JSON.stringify(expectedStatuses)}`,
  );
}

console.log(
  "built Bun HTTP boundary passed with JSON outcome and correlation assertions",
);
