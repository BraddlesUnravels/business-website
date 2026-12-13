# Data Model: Centralized Qwik Server Error Handling and HTTP Logging

This feature introduces no persistence. Each request's context exists only
for that request and is discarded after the response outcome is logged.

## RequestContext

| Field       | Type             | Ownership and use                                                                                                 |
| ----------- | ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `requestId` | UUID string      | Generated once at Bun ingress; reused by the HTTP outcome and any correlated Qwik error record.                   |
| `startedAt` | monotonic number | Captured once at ingress; used only to calculate `duration_ms` when a response is available or the request fails. |

The context is immutable and request-scoped. The outer Bun fetch invocation
owns its local copy. Bun `AsyncLocalStorage` was verified in the disposable
production probe to propagate it to the standard Qwik file-based plugin,
including across 16 concurrent controlled failures. Preserve that isolation;
do not use a mutable current-request variable, global registry, or
pending-request map.

The demo action's expected missing-configuration path also places the finite
`DEMO_ACCESS_LINK_UNCONFIGURED` marker in Qwik's per-request `sharedMap`.
This marker is not part of `fail()` data or any serialized client state. The
standard file-based plugin emits an `action.failure` record after
`event.next()` and uses the ID from the verified `AsyncLocalStorage` bridge.

## Diagnostic records

`server.started`, `http.request`, `server.error`, `action.failure`,
`process.unhandled_rejection` and `process.uncaught_exception` are ephemeral
JSON-lines events. The exact common fields and event contexts are defined by
[`contracts/log-record.schema.json`](contracts/log-record.schema.json), based
on the proposed contract in [spec.md §6](spec.md#6-proposed-log-record-contract).

An HTTP record's `duration_ms` ends when the `Response` is available; it does
not measure network transfer or completion of a streamed body. If no response
exists, omit `status_code` and use the explicit failure outcome. A returned
5xx response is logged at error severity; an intentional `ServerError` is not
by itself an exception record.
