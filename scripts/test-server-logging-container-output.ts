import assert from "node:assert/strict";
import { validateContainerLogOutput } from "./check-server-logging-container-output";

const records = [
  {
    timestamp: "2026-12-14T03:00:00.000Z",
    level: "info",
    service: "business-website",
    event: "server.started",
    message: "Server started",
    context: { port: 3000 },
  },
  {
    timestamp: "2026-12-14T03:00:01.000Z",
    level: "info",
    service: "business-website",
    event: "http.request",
    message: "HTTP request handled",
    context: {
      request_id: "550e8400-e29b-41d4-a716-446655440000",
      method: "GET",
      route: "page",
      outcome: "response_returned",
      status_code: 200,
      duration_ms: 2,
    },
  },
];

const validRecords = records.map((record) => JSON.stringify(record)).join("\n");
assert.equal(validateContainerLogOutput(`${validRecords}\n`), records.length);

// Keep the records otherwise valid so this specifically exercises the final-LF guard.
assert.throws(
  () => validateContainerLogOutput(validRecords),
  /must end with LF/,
);

console.log(
  "Container log parser accepts final-LF NDJSON and rejects missing final LF",
);
