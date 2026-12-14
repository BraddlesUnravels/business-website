import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { isValidServerLogRecord } from "../../scripts/server-logging-schema";

const pinoMock = vi.hoisted(() => {
  const info = vi.fn();
  const error = vi.fn();
  const instance = { info, error, flush: vi.fn() };
  return { instance, info, error };
});

vi.mock("pino", () => ({
  default: vi.fn(() => pinoMock.instance),
}));

import { serverLogger } from "../../src/lib/server/logger";

const requestId = "550e8400-e29b-41d4-a716-446655440001";
let emittedRecords!: Record<string, unknown>[];

type InvalidRecordCase = {
  name: string;
  event: string;
  outcome?: "response_returned" | "request_failed";
  mutate: (record: Record<string, unknown>) => void;
};

const invalidRecordCases: InvalidRecordCase[] = [
  {
    name: "missing event",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      delete record.event;
    },
  },
  {
    name: "unknown error_type",
    event: "server.error",
    mutate: (record) => {
      (record.context as Record<string, unknown>).error_type = "MadeUpError";
    },
  },
  {
    name: "unknown error_code",
    event: "server.error",
    mutate: (record) => {
      (record.context as Record<string, unknown>).error_code = "MADE_UP";
    },
  },
  {
    name: "unknown root field",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      record.unexpected = true;
    },
  },
  {
    name: "unknown context field",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      (record.context as Record<string, unknown>).unexpected = true;
    },
  },
  {
    name: "response_returned without status_code",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      delete (record.context as Record<string, unknown>).status_code;
    },
  },
  {
    name: "request_failed with fabricated status_code",
    event: "http.request",
    outcome: "request_failed",
    mutate: (record) => {
      (record.context as Record<string, unknown>).status_code = 503;
    },
  },
  {
    name: "invalid date-time format",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      record.timestamp = "not-a-date";
    },
  },
  {
    name: "invalid uuid format",
    event: "http.request",
    outcome: "response_returned",
    mutate: (record) => {
      (record.context as Record<string, unknown>).request_id = "not-a-uuid";
    },
  },
];

beforeAll(() => {
  const source = `
    import { serverLogger } from "./src/lib/server/logger.ts";
    const requestId = "${requestId}";
    serverLogger.serverStarted(4321);
    serverLogger.httpRequest("info", {
      request_id: requestId,
      method: "GET",
      route: "page",
      outcome: "response_returned",
      status_code: 200,
      duration_ms: 12,
    });
    serverLogger.httpRequest("info", {
      request_id: requestId,
      method: "GET",
      route: "page",
      outcome: "response_returned",
      status_code: 404,
      duration_ms: 13,
    });
    serverLogger.httpRequest("error", {
      request_id: requestId,
      method: "POST",
      route: "project",
      outcome: "response_returned",
      status_code: 503,
      duration_ms: 14,
    });
    serverLogger.httpRequest("error", {
      request_id: requestId,
      method: "GET",
      route: "page",
      outcome: "request_failed",
      duration_ms: 15,
    });
    serverLogger.serverError({
      request_id: requestId,
      error_type: "TypeError",
      error_code: "INTERNAL_ERROR",
    });
    serverLogger.actionFailure(
      requestId,
      "DEMO_ACCESS_LINK_UNCONFIGURED",
    );
    serverLogger.processUnhandledRejection({
      error_type: "UnknownError",
      error_code: "UNKNOWN_ERROR",
    });
    serverLogger.processUncaughtException({
      error_type: "NonError",
    });
    await new Promise<void>((resolve) =>
      serverLogger.flush(() => resolve()),
    );
  `;
  const output = execFileSync("bun", ["-e", source], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  emittedRecords = output
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Record<string, unknown>);
});

describe("server logger facade", () => {
  it("should emit records valid against the approved JSON Schema", () => {
    expect(emittedRecords).toHaveLength(9);
    for (const [index, record] of emittedRecords.entries()) {
      expect(
        isValidServerLogRecord(record),
        `emitted facade record ${index + 1}`,
      ).toBe(true);
    }

    expect(emittedRecords.map((record) => record.event)).toEqual([
      "server.started",
      "http.request",
      "http.request",
      "http.request",
      "http.request",
      "server.error",
      "action.failure",
      "process.unhandled_rejection",
      "process.uncaught_exception",
    ]);
  });

  it("should emit the safe HTTP outcome fields", () => {
    serverLogger.httpRequest("info", {
      request_id: requestId,
      method: "GET",
      route: "page",
      outcome: "response_returned",
      status_code: 200,
      duration_ms: 12,
    });
    expect(pinoMock.info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "http.request",
        context: expect.objectContaining({ status_code: 200 }),
      }),
      "HTTP request handled",
    );
  });

  it("should make every returned 5xx outcome error-level", () => {
    const httpRecords = emittedRecords.filter(
      (record) => record.event === "http.request",
    );
    const serverErrorOutcome = httpRecords.find((record) => {
      const context = record.context as Record<string, unknown>;
      return context.status_code === 503;
    });
    expect(serverErrorOutcome?.level).toBe("error");

    const failedOutcome = httpRecords.find((record) => {
      const context = record.context as Record<string, unknown>;
      return context.outcome === "request_failed";
    });
    expect(failedOutcome?.level).toBe("error");
  });

  it.each(invalidRecordCases)("should reject $name", (scenario) => {
    const source = emittedRecords.find((record) => {
      if (record.event !== scenario.event) return false;
      if (!scenario.outcome) return true;
      const context = record.context as Record<string, unknown>;
      return context.outcome === scenario.outcome;
    });
    if (!source) throw new Error(`Missing emitted ${scenario.event} fixture`);
    const invalidRecord = JSON.parse(JSON.stringify(source)) as Record<
      string,
      unknown
    >;
    scenario.mutate(invalidRecord);
    expect(isValidServerLogRecord(invalidRecord)).toBe(false);
  });

  it("should keep exception messages and objects out of emitted fields", () => {
    serverLogger.serverError({
      error_type: "Error",
      error_code: "INTERNAL_ERROR",
    });
    expect(pinoMock.error).toHaveBeenCalledWith(
      {
        event: "server.error",
        context: {
          error_type: "Error",
          error_code: "INTERNAL_ERROR",
        },
      },
      "Server operation failed",
    );
  });
});
