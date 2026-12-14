# Feature Specification: Centralized Qwik Server Error Handling and HTTP Logging

**Project:** `business-website`  
**Feature directory:** `specs/006-server-logging/`  
**Created:** 2026-12-13  
**Status:** Owner-approved for local implementation on 2026-12-14; release and deployment are not authorized.  
**Source outline baseline:** `project-without-media(2).zip`  
**Planning baseline:** `1282b4d712a6421891ab227dd7161005bf72bffa` on `feat/006-server-error-n-http-logging`  
**Owner clarification:** Produce structured JSON for Azure collection. Do not distribute logging calls throughout application code. Server code should throw errors; a single top-level error handler and the same centralized logger should handle errors and HTTP request logging. Each inbound request should be tagged and its outcome correlated to that tag for performance measurement, without unnecessary tracing infrastructure. Use core Pino as the structured logging engine and pino-pretty for local development output.

**Owner decision (2026-12-13):** A status-only 503 record is insufficient for
the missing demo-access configuration. Emit a separate safe diagnostic code
centrally while preserving the existing `fail(503, …)` response and message.
Do not expose the code or configuration value in the action payload.

**Owner decisions (2026-12-14):** Accept the documented exception-visibility
limits and errors after SSR response commitment; do not add application-wide
logging or completeness workarounds. Preserve intentional Qwik `ServerError`
responses and log their 5xx HTTP outcomes at error severity without treating
them as unexpected exceptions. A production-like Bun server with Pino Pretty
is sufficient locally; Vite development log parity is excluded. Measure until
the response is available, not until its stream completes. Preserve SSR-only
rendering.

**Owner approval (2026-12-14 11:47 +11:00):** The owner approved this
specification and the architect-reviewed implementation plan, and authorized
local implementation within their scope. This does not authorize push, merge,
publication, release, deployment, infrastructure changes or a Qwik security
upgrade. The Docker image check remains an implementation acceptance gate.

## 1. Objective

Introduce one centralized server observability boundary around the production Bun/Qwik HTTP server.

Application code remains concerned with its own responsibilities. It throws errors when an operation cannot continue and uses normal framework control flow for expected outcomes. Logging, exception classification, safe error responses and HTTP diagnostics are infrastructure responsibilities, not responsibilities of routes, actions, loaders, services or components.

The infrastructure uses Pino to emit newline-delimited JSON to standard output for production collection by Azure. Local development uses pino-pretty to display the same structured events in a human-readable format. The application does not send logs directly to Azure.

## 2. Architecture requirements

- **One top-level error handler:** one authoritative implementation for classifying unexpected server errors, generating safe error diagnostics and deciding the applicable HTTP error response where a response can still be produced.
- **One central HTTP logging boundary:** observe requests and their outcomes once, regardless of which server response path handles them.
- **One shared server logger:** use a single core Pino instance behind the server-only logging contract to serialize and emit both error and HTTP events (and server startup diagnostics) in the same structured JSON format. Only the logging module imports Pino.
- **No distributed logging:** application routes, route actions, loaders, helpers, services and UI components MUST NOT import or call the logger. Do not introduce catch-and-log-and-rethrow patterns, logging decorators, logger injection through application code or console calls for error reporting.
- **Throw errors:** failing server operations should throw errors using standard Error objects or a minimal typed error where a specific classification genuinely matters. Do not introduce a large custom exception hierarchy. Expected outcomes, including ordinary not-found, framework redirects and validation failures, retain their appropriate control flow; they are not unexpected exceptions.

### Conceptual request flow

```mermaid
flowchart TD
    I[Incoming HTTP request] --> B[Central Bun request boundary]
    B --> C[Generate request ID and capture monotonic start time]
    C --> H[Existing server handler]
    H --> M[Media or static assets]
    H --> Q[Qwik routing, loaders and actions]
    H --> N[Not-found fallback]
    M --> R[Returned response]
    Q --> R
    N --> R
    H -. Unexpected error .-> E[Central error handler]
    E --> F[Safe error response when possible]
    F --> R
    R --> O[Reuse same request ID and record elapsed time]
    O --> V[Return response]
    O -. HTTP event .-> L[Typed server logger backed by Pino]
    E -. Error event .-> L
    L --> S[JSON lines on stdout]
    S -. External collection .-> A[Azure]
```

Use Qwik City's standard file-based global plugin middleware at
`src/routes/plugin.ts`, with an `onRequest` handler wrapping
`await event.next()`. Qwik City discovers this file and adds it to its
generated `serverPlugins` list; application code must not manually edit or
construct that list, replace the adapter, or add a custom router. The file
plugin is the framework-supported middleware seam, not an additional
framework integration. It runs inside Qwik routing; the outer Bun boundary
remains responsible for final HTTP outcomes, including media/static branches
and adapter-returned responses.

## 3. Current-state findings

The snapshot uses Qwik/Qwik City 1.20.4, Bun 1.4.5 and a containerized Bun SSR entry.

| Location                                                       | Required treatment                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/entry.bun.ts`                                             | Owns the production HTTP fetch flow: media, static/precompressed assets, Qwik routing and fallback. Place central instrumentation at this outer boundary so early returns are covered. Existing startup and process exception/rejection console diagnostics must use the same infrastructure logger. |
| `src/entry.ssr.tsx`                                            | Qwik rendering entry; preserve the existing SSR/streaming path and do not scatter logging into rendering code.                                                                                                                                                                                       |
| `src/routes/plugin.ts`                                         | Use the standard Qwik City file-based global `onRequest` middleware to intercept downstream errors; do not manually register `serverPlugins`.                                                                                                                                                        |
| `src/routes/projects/[slug]/index.tsx`                         | Contains a direct `console.error` for missing demo access configuration and returns a 503 action failure. Remove the local diagnostic responsibility. The standard Qwik plugin emits the safe diagnostic while preserving the existing user-facing action failure and access gate.                   |
| `src/lib/demo-access.ts`                                       | Resolves credentials-bearing links; remains logging-free.                                                                                                                                                                                                                                            |
| `src/lib/media-response.ts`, `src/lib/response-compression.ts` | Streaming and range/compression behaviour must not be changed merely to instrument responses.                                                                                                                                                                                                        |
| `src/routes/health/index.ts`                                   | GET/HEAD health endpoints; requests are covered by the HTTP boundary without route-level instrumentation.                                                                                                                                                                                            |
| `docker/Dockerfile`, `.github/workflows/integration.yml`       | Existing container runtime and log retrieval; validate standard output locally.                                                                                                                                                                                                                      |

### Verified framework boundaries and accepted limitations

The Qwik City 1.20.4 production build discovers `src/routes/plugin.ts` as a
file-based server plugin. Its `onRequest` middleware runs around downstream
route middleware, actions, loaders and rendering; a `try/catch` around
`await event.next()` can observe an unexpected downstream rejection before
Qwik's fallback when response headers are not yet committed. A disposable
production build verified this generated registration and exercised it over
Bun HTTP. This is why the plan uses the ordinary file-based plugin rather
than direct `serverPlugins` registration or a custom adapter.

The feature MUST NOT claim complete exception coverage:

- Qwik's separate `server$` path may replace the original exception with a
  `ServerError` before the plugin can observe it.
- Errors converted to responses by Qwik City's Bun adapter, including
  route-module loading and some static/not-found setup failures, are not
  recoverable by the outer fetch catch. Existing adapter catches may emit
  their own `console.error` output or adapter-provided error text; those
  framework-owned outputs are outside this feature's JSON/sanitization
  guarantee and are an accepted residual risk. Do not fork/replace the
  adapter or add app-wide logging to close this gap.
- If an SSR error occurs after response headers/stream are committed, log the
  observed error but do not attempt to replace the response. The recorded
  HTTP status remains the status already selected; duration remains
  response-ready time, not stream completion.

Qwik control-flow exceptions MUST be preserved. In particular,
`AbortMessage` subclasses (redirect, rewrite, exit, send, text, html and json)
and `ServerError` must not be classified as unexpected exceptions. An
intentional `ServerError` response retains its status and payload. The Bun
HTTP outcome is still recorded once, at error severity for status 500–599;
no separate `server.error` event is emitted for that intentional response.
Unexpected thrown errors visible to the plugin or outer Bun boundary produce
one safe `server.error` record. Before response commitment they map to a
generic 500; after commitment they are logged without response replacement.

For the demo configuration case, preserve the existing 503 and action failure
presentation. Before returning the expected `fail(503, …)`, mark the request
with the finite diagnostic code `DEMO_ACCESS_LINK_UNCONFIGURED` in request-
local server context. The standard file-based Qwik plugin emits a separate
`action.failure` record correlated to the HTTP outcome. Do not call a logger,
throw an exception, or add the diagnostic code to the action payload.

Process exceptions/rejections have no guaranteed request context or writable
response. Their handlers must use the same infrastructure logger without
swallowing fatal process behavior; do not attempt an HTTP response.

## 4. Scope

### In scope

- Central server error handler and HTTP request logging at the production server boundary.
- Central diagnostic event for the expected demo configuration failure, without changing its action response.
- Single Pino-backed structured JSON logger used exclusively by server infrastructure.
- Human-readable local development output using `pino-pretty`, installed as a development-only dependency.
- Removal of in-scope direct application console diagnostics.
- Centralized startup and process-level exception/rejection diagnostics.
- Safe, typed log records and necessary framework-level integration.
- Verification of error propagation, HTTP logging and valid container output.

### Out of scope

- Direct logger or Pino usage inside application/business code.
- Additional logging packages such as `pino-http`, custom transports and production transport workers. Only core Pino and development-only `pino-pretty` are in scope.
- Direct Azure SDK/API integration, collection configuration, Application Insights, log persistence, dashboards, alerts, retention and distributed tracing.
- Client-side logging and visitor analytics.
- Per-function tracing, automatic argument logging, arbitrary body or header logging.
- Broad application exception-model refactors, new user-facing error designs and unrelated server changes.
- Full Vite development/preview access-log parity or comprehensive stream instrumentation. Document genuine framework/stream limitations; do not claim errors after response availability were captured if they weren't.

## 5. Functional requirements

### Error handling

- **FR-001:** Implement a single authoritative server error handler. Infrastructure adapters may forward errors to it; they must not duplicate its classification, response mapping or emission logic.
- **FR-002:** Normal application code must not call a logger or catch an error solely for logging. Let unexpected errors propagate to the infrastructure boundary. A local catch is appropriate only for genuine recovery or required domain/framework behaviour.
- **FR-003:** Preserve Qwik `AbortMessage` control flow (including redirects, rewrites, exits and send/text/html/json responses) and `ServerError` responses. Do not turn them into unexpected 500s or exception events. Returned 4xx responses are not exceptions.
- **FR-004:** For unexpected errors observed by the file-based Qwik plugin or outer Bun boundary, emit a safe diagnostic and return a generic 500 when a response can still be selected. Preserve intentional `ServerError` status and payload. After response commitment, do not attempt replacement. Adapter-converted errors outside these boundaries are an accepted limitation; do not claim their bodies are sanitized.
- **FR-005:** Capture and report each observable unexpected error once at its authoritative boundary. A `ServerError` is preserved and produces an HTTP outcome only; a 5xx outcome uses error severity but is not itself an exception. Avoid duplicate exception reports between framework, fetch and process handling. Safely handle arbitrary thrown/rejected values and preserve process failure semantics.
- **FR-006:** Migrate existing server-started and uncaught exception/rejection diagnostics to the central infrastructure. Report successful listening only after listener creation; verify the pinned runtime's fatal failure behaviour.

### Central HTTP logging

- **FR-007:** Observe all production HTTP requests at one outer server boundary. The existing media, static/precompressed, Qwik routing/SSR and fallback branches must not contain their own access log calls or bypass that boundary.
- **FR-008:** Emit one HTTP outcome record for each request with method, safe route/category, actual returned response status, severity and monotonic duration until the `Response` is available. If no response can be returned, omit status and record a failure outcome. A status of 500–599 uses error severity whether intentional or unexpected. Duration is not transfer time or SSR stream completion.
- **FR-009:** A server error diagnostic and its HTTP outcome are distinct events, not redundant exception reports. Assign each request a unique server-generated request ID and monotonic start time in immutable request-local context at Bun ingress. Reuse that metadata for the outcome and any associated error event. Use the verified Bun `AsyncLocalStorage` bridge to expose the ID to the standard file-based Qwik plugin; do not add a request header, mutable current-request global, registry, logger injection or distributed tracing.
- **FR-010:** Initially log all HTTP outcomes including health, assets and media. Success/redirect/ordinary client-error outcomes normally use info, and server-error outcomes use error. Any health/asset filtering or sampling policy must be explicitly agreed rather than silently losing requests.
- **FR-011:** HTTP instrumentation must not consume, buffer, clone for reading or modify request/response bodies, delay streaming, or alter cache, CSP, compression, ranges, origin checks or redirect semantics.

### Minimal request correlation and performance measurement

The request ID is an internal tag; it does not need to be written to the inbound Request or the outgoing Response. The HTTP boundary already owns both sides of the request lifecycle, so it can keep the tag and start time together in request-local state and read them after awaiting its handler. For example, conceptually:

```ts
const requestId = crypto.randomUUID();
const startedAt = performance.now();

// Await the existing server handler through the central error boundary.
// On response availability or terminal failure, use these same local values.
```

The same request ID is recorded in the outcome log. Duration is the difference between the monotonic time at the outcome and the original start time. No second request ID is generated at egress. Use request-local state, not a shared mutable current-request variable, a global request-ID registry or a map of pending requests. The verified Bun `AsyncLocalStorage` bridge exposes the same request metadata
to the standard Qwik file-based plugin. Preserve the tested isolation; do not
add a request header, registry, mutable global or separate propagation
system.

One outcome event contains the request ID, method, safe route, actual status (where available) and duration. An additional ingress log, response header, metrics SDK, span hierarchy, separate timing records or per-operation instrumentation is not required. Azure can aggregate duration records by route and status to derive request counts and latency percentiles after the hosting-side ingestion/parsing is configured. This measures server response availability, not full body transfer, client latency, or completion of streaming SSR.

### Shared logger and output

- **FR-012:** Provide one reusable, typed, server-only structured logger, backed by a single core `pino` instance and called by infrastructure only. Keep Pino imports and configuration inside that logging module, and do not expose the raw Pino instance to the wider application. Pino performs JSON serialization, severity, timestamp and output handling; the infrastructure contract owns event schemas, safe field selection and error classification remains with the error handler.
- **FR-013:** Configure Pino to emit each application-owned production record as exactly one valid JSON object on a newline-terminated line via its direct `stdout` destination, without transport workers, pretty printing or custom/file/network transports. No ANSI colour, free-text prefixes, pretty printing or multiline dumps in Pino production output. Error severity is a field, not a separate output schema. Development may format these same events using `pino-pretty` only at the local output boundary. Framework-owned adapter `console.error` output is an accepted exception to the application's JSON-only guarantee.
- **FR-014:** Configure Pino to produce the common fields defined in Section 6 rather than silently adopting its default field names or numeric level representation; use typed, allowlisted event-specific fields. Support `debug`, `info`, `warn` and `error`. Do not allow metadata to overwrite common fields.
- **FR-015:** Never log raw full URLs, query parameters, arbitrary paths, headers, cookies, authorization, bodies, environment dumps, redirect destinations, demo access codes, credentials, IP addresses or user agents. Use trusted known route templates or coarse categories for user-controlled paths. Serialize safe error type/code and bounded approved diagnostic fields only; omit uncertain raw messages/stacks and arbitrary object dumps. Never pass raw request, response or exception objects into Pino; select allowed fields first. Pino redaction can serve as defense in depth for known sensitive fields, not as proof that arbitrary secrets in strings or unknown fields are removed.
- **FR-016:** Invalid metadata, cyclic objects, non-Error throws and serialization failures must be handled safely. Logger failures must not recursively log, replace a valid response or swallow a fatal process error.
- **FR-017:** Keep logging code and diagnostics out of the client bundle, serialized Qwik state, HTML and action payloads. No Azure credentials, Azure SDK, persistent writable volumes or network calls are required to emit records. Wire Pino as a production dependency and pino-pretty as a development dependency via Bun and the lockfile. The candidate versions have passed the production Qwik SSR build and a fresh production-only Bun install/runtime; the final Docker image still requires a focused acceptance check.

- **FR-018:** Local production-like Bun logs MUST be human-readable using `pino-pretty`. Keep one Pino event schema and one error/HTTP boundary; formatting is presentation only and must not change logged fields. Pipe the built Bun server's stdout through the locally installed formatter with `--messageKey message`. Vite development log parity is explicitly excluded.
- **FR-019:** When the demo access link is not configured, the server MUST retain the existing `fail(503, …)` action result and user-facing message, and the central Qwik middleware MUST emit one `action.failure` record with `diagnostic_code: "DEMO_ACCESS_LINK_UNCONFIGURED"` and the originating request ID. Pass the marker through request-local server context, not through the serialized action payload. Do not represent this expected failure as a thrown exception or log configuration values.
- **FR-020:** Preserve SSR-only HTML generation. Configure the Bun adapter with `bunServerAdapter({ ssg: null })`; a `build.ssg` field does not disable adapter SSG. Do not add static page generation to satisfy this feature.

### Pino implementation constraint

Core `pino` is the selected logging engine. Pino owns log serialization and emission, not the HTTP lifecycle, correlation ID generation, performance measurement, or exception-to-response mapping. Retain the existing fetch-based Bun server flow and use the single central HTTP boundary and error handler described above.

Configure the logger in one server-only module. Illustrative configuration (not the complete typed facade or required implementation):

```ts
import pino from "pino";

const logger = pino({
  level: "info",
  base: { service: "business-website" },
  messageKey: "message",
  timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
  formatters: {
    level: (label) => ({ level: label }),
  },
});
```

Do not export the raw instance into application code. The infrastructure-only facade should construct the stable `event`, `message` and allowlisted `context` fields defined below. The example deliberately uses the direct default stdout path and does not set up Pino transports. Disposable production probes on Bun 1.4.5 verified the Qwik SSR build, direct output, schema formatting, request correlation and concurrency with Pino 10.4.0 and pino-pretty 13.2.0; the final Docker image remains unverified because Docker was unavailable. The implementation must recheck the selected dependency versions and Docker output, plus fatal/shutdown delivery. Do not add worker bundling plugins, `pino-http` or another logging package merely to implement this brief. The expressly required `pino-pretty` development dependency must not be imported or required by the production logger. Format local output outside the application process with the verified CLI key option; Vite development log parity is excluded.

## 6. Proposed log record contract

| Common field | Type   | Description                                                        |
| ------------ | ------ | ------------------------------------------------------------------ |
| `timestamp`  | string | ISO 8601 UTC timestamp                                             |
| `level`      | string | debug, info, warn, error                                           |
| `service`    | string | `business-website`                                                 |
| `event`      | string | Stable identifier                                                  |
| `message`    | string | Safe, concise description                                          |
| `context`    | object | Typed event-specific fields; required for each event defined below |

Illustrative events:

| Event                                                        | Context                                                                 |
| ------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `server.started`                                             | port                                                                    |
| `http.request`                                               | request_id, method, route, outcome, status_code when known, duration_ms |
| `server.error`                                               | request_id when available, error_type, error_code when available        |
| `action.failure`                                             | request_id, allowlisted diagnostic_code                                 |
| `process.unhandled_rejection` / `process.uncaught_exception` | safe error category, request_id if reliably known                       |

Error types MUST be mapped to a finite safe category set: `Error`,
`TypeError`, `RangeError`, `ReferenceError`, `SyntaxError`, `URIError`,
`EvalError`, `UnknownError` or `NonError`. Unknown `Error` subclasses map to
`UnknownError`; arbitrary thrown values map to `NonError`. Do not log
user-controlled constructor names. Error codes, when emitted, MUST use an
approved stable code from the schema; do not copy exception messages or
arbitrary `.code` properties.

Example output (fictional records):

```json
{"timestamp":"2026-12-13T09:00:00.000Z","level":"info","service":"business-website","event":"server.started","message":"Server started","context":{"port":3000}}
{"timestamp":"2026-12-13T09:01:00.000Z","level":"info","service":"business-website","event":"http.request","message":"HTTP request handled","context":{"request_id":"550e8400-e29b-41d4-a716-446655440001","method":"GET","route":"/projects/:slug","outcome":"response_returned","status_code":200,"duration_ms":12.4}}
{"timestamp":"2026-12-13T09:02:00.000Z","level":"error","service":"business-website","event":"server.error","message":"Server operation failed","context":{"request_id":"550e8400-e29b-41d4-a716-446655440002","error_type":"Error","error_code":"INTERNAL_ERROR"}}
{"timestamp":"2026-12-13T09:02:00.010Z","level":"error","service":"business-website","event":"http.request","message":"HTTP request handled","context":{"request_id":"550e8400-e29b-41d4-a716-446655440002","method":"GET","route":"/projects/:slug","outcome":"response_returned","status_code":500,"duration_ms":10.3}}
{"timestamp":"2026-12-13T09:03:00.000Z","level":"error","service":"business-website","event":"action.failure","message":"Demo action unavailable","context":{"request_id":"550e8400-e29b-41d4-a716-446655440003","diagnostic_code":"DEMO_ACCESS_LINK_UNCONFIGURED"}}
```

Field names are proposed application-level conventions, not a prescribed Azure table schema.

## 7. Acceptance criteria

1. **Centralization:** Static source/import review confirms the application modules contain no Pino/logger imports, direct logging calls, or newly introduced catch/log/rethrow patterns. Verify that only the server logging module constructs a Pino instance and imports the package. All application-owned emitted records originate from infrastructure.
2. **Error propagation:** Controlled unexpected errors thrown in a loader, route action and SSR operation reach the centralized handler where the standard Qwik plugin exposes them. No duplicated exception event; generic safe 500 before commitment. Intentional `ServerError` status/payload is preserved and produces only an error-severity HTTP outcome. Framework-swallowed, adapter-converted and post-commit cases remain accepted limitations; do not extend framework coupling to eliminate them.
3. **HTTP coverage:** Tests exercise successful page, missing route, health GET/HEAD, static asset, media/range, compression and demo action request paths in the built runtime. One HTTP record per request, with correct observed status and non-negative duration. Expected redirects and client errors are not unexpected exceptions.
4. **Request tagging and concurrency:** Overlap at least two independent requests with deliberately different controlled handling durations and complete them in a different order. Verify distinct server-generated IDs, reuse of the ingress ID for the corresponding outcome, correct independent elapsed times, and matching error IDs where applicable. No mutable global request state, pending-request registry or application logger plumbing.
5. **Security:** Test disposable secret canaries in URL/query, headers, form data, redirects, environment and thrown errors at the supported application boundaries. No prohibited values appear in Pino records or generic 500 responses. Test malformed/cyclic values and log-injection characters. Framework-owned adapter responses and console output are outside this guarantee.
6. **Container output:** Production container with the selected Pino dependency emits parseable newline-delimited JSON on stdout for application-owned startup, request and error records, matching the Section 6 field contract. Verify actual production packaging and fatal/shutdown diagnostic behaviour; no transport workers, additional write permissions, external services or network dependencies are needed. Framework-owned adapter output remains the accepted exception described above.
7. **Preservation:** Existing demo access security, 503 failure presentation, response/streaming semantics, caching and SSR behaviour remain intact. The missing-configuration action emits exactly one correlated `action.failure` diagnostic, while the code remains absent from its serialized payload and user-facing response. Applicable format, lint, typecheck, unit, build, existing browser and container checks pass; process-failure behaviour is verified in isolated subprocess tests.
8. **Development formatting:** The probe verified Pino Pretty formatting with `--messageKey message` and a production-only install without pino-pretty. The implementation must wire the built-Bun `serve` pipe and verify it preserves diagnostic fields, request IDs, levels and privacy rules. Vite development parity is excluded. Confirm application-owned production records remain raw JSON without pino-pretty in the Docker image.
9. **Review:** Architect records the actual Qwik error propagation integration, known streaming limitations, and reasons for any local catches retained for real recovery rather than logging. Independent review verifies the separation of concerns.

## 8. Architect handoff

Keep the primary request flow visible, not obscured by instrumentation. A small infrastructure area is preferable to cross-cutting imports throughout the application. Proposed responsibilities are:

- HTTP boundary: request observation and outcome timing.
- Error handler: exception classification and safe response mapping.
- Logger: infrastructure-only typed contract, backed by one Pino instance for structured JSON record emission to stdout.

Core Pino is the owner-selected logging engine; pino-pretty is the owner-selected local development formatter. Its exact compatible version, module names, typed facade, configuration, production build integration and framework hook mechanisms belong to the implementation plan. Prefer the smallest complete solution: add Pino as the sole new production logging dependency and pino-pretty as a devDependency; verify both against the pinned Bun/Qwik toolchain without introducing additional logging infrastructure. Verify Qwik's actual exception and action-response behaviour before selecting the implementation. Do not simply wrap Bun fetch and assume all exceptions reach it.

Follow the ratified Constitution v1.1.0 and applicable Spec Kit workflow:
owner clarification/approval, implementation plan with Constitution Check,
actionable tasks and independent verification. The owner has approved local
implementation within the scope recorded above; push, merge, publication,
release, deployment and infrastructure changes are not authorized. Azure
collection configuration and actual Azure ingestion have not been verified
and remain outside application scope.

**Definition of done:** Server logic can throw errors normally without knowing anything about logging. A single centralized error-handling responsibility and a central HTTP boundary use the same Pino-backed structured stdout logger (raw JSON in production, pino-pretty presentation in development), with unique ingress request tags, correlated elapsed-time outcomes and no application-level logging scattered throughout the codebase.
