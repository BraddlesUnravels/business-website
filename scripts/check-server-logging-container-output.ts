import { assertValidServerLogRecord } from "./server-logging-schema";

export const validateContainerLogOutput = (output: string): number => {
  if (!output.endsWith("\n")) {
    throw new Error("Captured application stdout must end with LF");
  }

  const lines = output.split("\n");
  lines.pop();
  if (lines.length === 0) {
    throw new Error("Captured application stdout contains no log records");
  }

  const records: Record<string, unknown>[] = [];
  for (const [index, rawLine] of lines.entries()) {
    const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
    if (!line.trim()) {
      throw new Error(`Captured application stdout line ${index + 1} is blank`);
    }

    let record: unknown;
    try {
      record = JSON.parse(line) as unknown;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Captured application stdout line ${index + 1} is not JSON: ${detail}`,
      );
    }

    assertValidServerLogRecord(record, `container stdout line ${index + 1}`);
    records.push(record as Record<string, unknown>);
  }

  if (!records.some((record) => record.event === "server.started")) {
    throw new Error("Container stdout is missing the server.started event");
  }
  if (!records.some((record) => record.event === "http.request")) {
    throw new Error("Container stdout is missing an http.request event");
  }

  return records.length;
};

const main = async (): Promise<void> => {
  const outputPath = Bun.argv[2];
  if (!outputPath) {
    throw new Error(
      "Usage: bun scripts/check-server-logging-container-output.ts <stdout-file>",
    );
  }

  const outputFile = Bun.file(outputPath);
  if (!(await outputFile.exists())) {
    throw new Error(
      `Captured application stdout file is missing: ${outputPath}`,
    );
  }

  const recordCount = validateContainerLogOutput(await outputFile.text());
  console.log(
    `Validated ${recordCount} newline-delimited application log records, including startup and HTTP events`,
  );
};

if (import.meta.main) {
  await main();
}
