# Research: Centralized Qwik Server Error Handling and HTTP Logging

**Status**: Architect review and owner plan approval complete; local
implementation authorized. **Baseline**:
`1282b4d712a6421891ab227dd7161005bf72bffa` on
`feat/006-server-error-n-http-logging`.

## Verified baseline

| Fact                                                                                                                        | Evidence                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Bun 1.4.5, Qwik 1.20.4 and Qwik City 1.20.4 are the checked-in/runtime versions.                                            | `package.json`, `bun.lock`, `docker/Dockerfile`; installed package versions reviewed by SSR/API specialists.     |
| `src/entry.bun.ts` owns one ordered production fetch flow for media, static/precompressed files, Qwik routing and fallback. | `src/entry.bun.ts`; SSR work record.                                                                             |
| `src/entry.bun.ts` currently logs startup and process events with `console`; process listeners can change fatal behavior.   | `src/entry.bun.ts`; isolated Bun 1.4.5 subprocess probes in `.project/work-records/006-plan-ssr-runtime-ssr.md`. |
| The demo action logs directly when configuration is absent, then returns `fail(503, …)`.                                    | `src/routes/projects/[slug]/index.tsx`; API work record.                                                         |
| The demo's expected 503, safe message and alert are asserted in an isolated browser case.                                   | `playwright/theme-demo-unconfigured.case.ts`.                                                                    |
| No current application code uses Qwik `server$` or `serverQrl$`.                                                            | Source search in `src/` on the planning baseline.                                                                |
| No Pino dependency is currently present.                                                                                    | `package.json`, `bun.lock`.                                                                                      |

## Decisions and rationale

### Separate HTTP outcome observation from exception reporting

**Decision**: The outer Bun `fetch` boundary is the sole HTTP outcome and
response-availability timing point. A `Response` status is an observed HTTP
result; it is not evidence that an exception occurred.

**Rationale**: The outer handler covers early media/static returns as well as
Qwik and fallback responses. It cannot observe exceptions already converted
to responses by Qwik. It must not read or buffer bodies.

**Alternatives considered**:

- Put access logs in routes, loaders or asset branches: rejected because it
  duplicates paths, misses early returns and violates the centralization
  requirement.
- Treat every 5xx response as an exception: rejected because expected action
  failures and other returned statuses are not thrown errors.

### Use Qwik's standard file-based plugin for downstream request failures

**Decision**: Use Qwik City's standard global route middleware at
`src/routes/plugin.ts`, with `onRequest` wrapping `await event.next()`. Qwik
discovers that file and generates the `serverPlugins` list. Do not manually
construct/register that list, replace the adapter or create a custom router.

**Rationale**: This is the framework-supported file convention over Qwik
City's request middleware chain. A disposable production build confirmed the
generated registration and a `try/catch` around `await event.next()` observed
controlled downstream failures before response commitment. This avoids
introducing additional framework coupling solely to log requests.

**Accepted limitations**: The owner accepts that framework-swallowed
errors, adapter catches outside the plugin/fetch boundaries, and errors after
response commitment are not completely intercepted or sanitized. Adapter
catches may emit framework-owned `console.error` output or adapter-provided
error text. Do not fork/replace the adapter or add app-wide logging to close
these gaps.

### Preserve Qwik control flow and intentional ServerError responses

**Decision**: Re-throw Qwik `AbortMessage` control flow unchanged. Preserve
intentional `ServerError` status and payload. The HTTP boundary records any
5xx at error severity; an intentional `ServerError` does not emit a
`server.error` exception event.

**Evidence**: The production probe observed the intentional 503 unchanged,
with an error-level HTTP outcome and no `server.error`. Unexpected
pre-commit failures observed by the plugin produced a generic 500 and one
correlated `server.error` plus one HTTP outcome.

**Rationale**: A returned 5xx describes an HTTP outcome and does not prove an
unexpected exception occurred. Keep the error event and access outcome
distinct.

### Share classification across Qwik and Bun error boundaries

**Decision**: Use one infrastructure error-policy function from both the
Qwik plugin catch and the outer Bun fetch catch. It classifies and reports the
failure once; each boundary only adapts the safe result to its response API.

**Rationale**: The outer boundary owns errors that escape early media/static
branches and records every HTTP outcome. The Qwik plugin observes supported
downstream route failures. Distinct catch sites do not require distinct error
classification or logging systems.

**Verification required during implementation**: Inject a controlled
unexpected failure into each supported boundary and assert one
`server.error` plus one HTTP outcome where a response can be returned.
Logger or error-policy failures must not recursively log or replace an
already valid response.

### Map thrown values to finite safe categories

**Decision**: Do not serialize arbitrary exception names, `.code` properties,
messages or stacks. Map known built-in error classes to the finite
`error_type` values in the spec/schema, unknown `Error` subclasses to
`UnknownError`, and arbitrary thrown values to `NonError`. Emit `error_code`
only from the schema's finite allowlist.

**Rationale**: Length limits and formatting patterns do not prevent arbitrary
or secret-bearing strings. A finite mapping makes the privacy contract
testable.

### Preserve the demo action and add a central diagnostic marker

**Decision**: Keep `fail(503, { message })` and the existing user-facing
dialog. When the access-link configuration is absent, set the finite
`DEMO_ACCESS_LINK_UNCONFIGURED` marker in the request's `sharedMap`. After
`await ev.next()`, the central plugin reads it and emits one `action.failure`
record with the same request ID. Never put the marker in the `fail` data.

**Rationale**: Qwik's `fail()` sets status and returns the failed action
payload. Throwing instead invokes Qwik's generic error path and is not
contract-equivalent. The HTTP outcome alone cannot distinguish this condition
from another 503, so the owner approved a separate safe diagnostic code.

**Contract evidence**: Qwik City 1.20.4 exposes a per-request `sharedMap` on
`RequestEventAction`; the server-plugin chain wraps the action with
`await ev.next()`, so it can observe the marker. Qwik serializes explicit
action result fields and does not serialize `sharedMap` wholesale. Keep the
marker out of `fail`, loader results and client state. The disposable
production probe verified the outer Bun request ID reaches the plugin through
`AsyncLocalStorage`, including distinct IDs across 16 concurrent controlled
failures.

**Verification required during implementation**: Assert the action response
and dialog remain unchanged, exactly one `action.failure` record is emitted
with `DEMO_ACCESS_LINK_UNCONFIGURED`, the ID matches the HTTP outcome, and
the marker is absent from the response/client state. Verify unrelated
failures, redirects and concurrent requests do not receive the marker.

### Process errors must retain fatal behavior

**Decision**: Process exception/rejection handlers must emit one safe
diagnostic through the shared logger and retain the intended non-zero
termination behavior. Verify delivery and shutdown in isolated subprocesses.

**Rationale**: On Bun 1.4.5, probes showed that adding a process listener
allows execution to continue unless termination is explicitly restored.
Returning from a listener would therefore silently change failure semantics.

### Pino and local formatting

**Decision**: Keep core Pino as the production JSON engine and
`pino-pretty` as development-only presentation. Disposable probes passed on
`pino@10.4.0` and `pino-pretty@13.2.0`; the owner approved these pins for
local implementation. Final Docker/container verification remains
an implementation acceptance check.

**Rationale**: The production Qwik SSR build and Bun runtime probe passed.
Pino defaults (`level` numeric, `time`, `msg`) did not match the feature
contract; explicit string level formatting, ISO `timestamp`, and
`messageKey: "message"` did. The Pino Pretty CLI formatted the configured
message key. A fresh production-only install retained Pino, omitted
pino-pretty, and successfully served the probe app. Docker was unavailable,
so image packaging remains unverified.

**Development boundary**: Use a locally formatted built-Bun `serve` command
with `pino-pretty --messageKey message`. The owner explicitly excludes
ordinary Vite `dev` request-log parity.

**Alternatives considered**:

- `pino-http`, custom transports, worker transports, direct Azure SDK and
  Application Insights: excluded by the draft.
- Production pretty printing: rejected because Azure collection requires
  one parseable JSON object per line.

## External evidence checked

- npm registry metadata: [pino/latest](https://registry.npmjs.org/pino/latest)
  reported 10.4.0; [pino-pretty/latest](https://registry.npmjs.org/pino-pretty/latest)
  reported 13.2.0 on 2026-12-13. Both returned no `engines` field.
- Pino primary README:
  [github.com/pinojs/pino](https://github.com/pinojs/pino) documents bundling
  support; this is not evidence that the pinned Bun/Qwik/Docker build works.
- Bun runtime compatibility:
  [Node.js API compatibility](https://bun.sh/docs/runtime/nodejs-apis)
  marks `AsyncLocalStorage` implemented and says its context does not
  propagate into Worker/MessagePort/BroadcastChannel events. The planned
  direct logger path must not depend on worker transports for correlation.

## Focused runtime probes (2026-12-14)

All probes ran in disposable copy
`/tmp/business-website-006-probe.5Z0dty`; no application code or dependencies
were changed in the primary checkout. The probe used Bun 1.4.5,
Qwik/Qwik City 1.20.4, Vite 7.3.8, Pino 10.4.0 and pino-pretty 13.2.0.

| Probe                                              | Result                                                                                                                                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production Qwik/Bun build (`bun run build.docker`) | Passed with candidate Pino packages.                                                                                                                                                                          |
| File-based plugin                                  | `src/routes/plugin.ts` was discovered and generated into `serverPlugins`; no direct list registration was needed.                                                                                             |
| Request correlation                                | Bun `AsyncLocalStorage` carried each ID into the plugin and outcome. Sixteen concurrent controlled failures retained distinct IDs; plugin error and HTTP records matched per request.                         |
| HTTP status                                        | Health/success returned 200, unmatched route 404, intentional `ServerError` 503, and unexpected pre-commit loader failure 500.                                                                                |
| Error behavior                                     | Intentional 503 payload/status remained intact and emitted only an error-severity HTTP outcome. Unexpected error emitted one `server.error` and a generic 500 response.                                       |
| Pino contract                                      | Defaults (`level`, `time`, `msg`) did not match. Explicit string `level`, ISO `timestamp`, and `messageKey: "message"` emitted the expected field shape. Pino Pretty rendered it with `--messageKey message`. |
| Sanitization                                       | Unexpected-error canaries were absent from the Pino records and generic 500 response in the tested plugin boundary.                                                                                           |
| Production-only install                            | Pino remained available; pino-pretty was omitted; the built app ran and passed status/sanitization checks.                                                                                                    |
| Output channels                                    | Production Pino records were JSON on stdout. `bun run serve` printed its invocation banner on stderr, not stdout.                                                                                             |
| Docker image                                       | Not run: Docker daemon was unavailable. Keep final image verification as a required implementation check.                                                                                                     |

Not verified: adapter-internal responses/output, framework-swallowed errors,
post-commit stream failure, process shutdown behavior or actual Docker image
behavior. These do not change the accepted feature scope; Docker packaging
remains an implementation acceptance check.

## Owner decisions and remaining gates

The owner accepted the supported framework boundary and post-commit limits,
prohibited app-wide logging/completeness workarounds, selected preservation
of intentional `ServerError` responses with error-level 5xx outcomes,
accepted production-like Bun/Pino Pretty output instead of Vite parity,
selected response-ready timing, and reaffirmed SSR-only rendering. These
decisions are recorded in [spec.md](spec.md).

The architect review and owner approval are complete. The owner authorized
local implementation within the approved scope. Docker image validation
remains a required implementation acceptance check; no release or deployment
is authorized.

## Specialist handoffs

- `.project/work-records/006-plan-ssr-runtime-ssr.md` — Qwik/Bun flow,
  exception paths, streaming, request scope and process behavior.
- `.project/work-records/006-plan-action-contract-api.md` — expected action
  failure, redirect and demo response contract.
- Architect findings are retained in
  `.project/assignments/assignment-register.md`; its agent session had
  read-only file tools.
