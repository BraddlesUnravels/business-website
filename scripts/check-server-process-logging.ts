export {};

const probes = [
  {
    event: "process.uncaught_exception",
    code: 'import { installProcessLogging } from "./src/lib/server/process-logging.ts"; installProcessLogging((code) => process.exit(code)); throw new TypeError("PROCESS_SECRET_CANARY");',
  },
  {
    event: "process.unhandled_rejection",
    code: 'import { installProcessLogging } from "./src/lib/server/process-logging.ts"; installProcessLogging((code) => process.exit(code)); Promise.reject(new RangeError("REJECTION_SECRET_CANARY"));',
  },
] as const;

for (const probeSpec of probes) {
  const probe = Bun.spawn(["bun", "-e", probeSpec.code], {
    cwd: process.cwd(),
    stdout: "pipe",
    stderr: "pipe",
  });

  const [exitCode, stdout] = await Promise.all([
    probe.exited,
    new Response(probe.stdout).text(),
  ]);
  if (exitCode !== 1) {
    throw new Error(`${probeSpec.event} probe exited ${exitCode}, expected 1`);
  }

  const records = stdout
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  const matching = records.filter((record) => record.event === probeSpec.event);
  if (matching.length !== 1) {
    throw new Error(
      `${probeSpec.event} expected exactly one JSON event, got ${matching.length}`,
    );
  }
  if (matching[0].level !== "error") {
    throw new Error(`${probeSpec.event} was not logged at error level`);
  }
  if (
    stdout.includes("PROCESS_SECRET_CANARY") ||
    stdout.includes("REJECTION_SECRET_CANARY")
  ) {
    throw new Error(`${probeSpec.event} exposed a disposable secret canary`);
  }

  const context = matching[0].context as Record<string, unknown>;
  if (
    typeof context.error_type !== "string" ||
    typeof context.error_code !== "string"
  ) {
    throw new Error(`${probeSpec.event} omitted finite safe error fields`);
  }
}

console.log("uncaught and unhandled process logging fatal exit passed");
