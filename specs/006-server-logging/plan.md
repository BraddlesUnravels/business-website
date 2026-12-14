# Implementation Plan: Centralized Qwik Server Error Handling and HTTP Logging

**Branch**: `feat/006-server-error-n-http-logging` | **Date**: 2026-12-14 |
**Spec**: [spec.md](spec.md)

**Status**: Owner-approved for local implementation on 2026-12-14. This plan
does not authorize push, merge, publication, release, deployment or
infrastructure changes.

**Planning baseline**: `1282b4d712a6421891ab227dd7161005bf72bffa` on
`feat/006-server-error-n-http-logging`. The outline cites
`project-without-media(2).zip`; use the live checkout SHA for future work.
The branch was at the planning baseline when reviewed.

## Summary

Add a typed, server-only Pino facade and a shared unexpected-error policy.
Keep the ordered Bun fetch flow behind one outer request boundary for request
IDs, response-ready duration and exactly one HTTP outcome record. Use Qwik
City's standard file-based global middleware at `src/routes/plugin.ts`, with
`onRequest` wrapping `await event.next()`, to observe downstream errors
before Qwik fallback where its chain exposes them. Do not manually register
`serverPlugins`, replace the adapter or build a custom router. The outer Bun
boundary owns final HTTP status and duration, including early media/static
responses.

The Bun ingress and Qwik plugin share immutable request metadata through
`AsyncLocalStorage`; a disposable production probe verified 16 concurrent
controlled failures retained distinct IDs through plugin error and HTTP
records. The plugin and outer boundary use one safe error policy. Preserve
Qwik control-flow exceptions and intentional `ServerError` responses. An
intentional 5xx produces one error-severity HTTP outcome and no
`server.error` event; an observable unexpected exception produces one
`server.error` plus its distinct HTTP outcome.

Runtime probes passed with Bun 1.4.5, Qwik/Qwik City 1.20.4, Vite 7.3.8,
Pino 10.4.0 and pino-pretty 13.2.0 for the production SSR build, JSON output,
request correlation, status handling, and safe generic 500 response. Pino
requires explicit string-level, ISO timestamp and `message` key formatting
to match the proposed contract. A fresh production-only install worked
without pino-pretty. Docker behavior remains unverified because no Docker
daemon was available; final container verification remains a required
implementation acceptance check.

Accepted limitations are explicit: framework-swallowed errors, adapter
responses outside the supported plugin/fetch catches, and errors after SSR
response commitment are not made complete by this feature. Do not add
application-wide logging or completeness workarounds. The implementation
must preserve SSR-only generation using the Bun adapter's
`bunServerAdapter({ ssg: null })` option; the current `build.ssg: null` entry
is not equivalent and is a pre-existing working-tree change to preserve
until an authorized implementation integrates the correct setting.

## Technical Context

- **Language and versions**: TypeScript 6; Qwik and Qwik City 1.20.4; Bun
  1.4.5 pinned in `package.json`.
- **Primary dependencies**: Use the owner-approved, probe-verified
  `pino@10.4.0` as a production dependency and `pino-pretty@13.2.0` as a
  development dependency. No dependency was added in the planning/task
  generation work. Do not add `pino-http`, transports, Azure SDKs or
  worker-based log processing.
- **Storage**: None. Records go to stdout; Azure collection is external and
  outside this feature.
- **Testing**: Vitest for logger, classification and request-local behavior;
  isolated Bun subprocess tests for fatal process events; built Bun HTTP and
  Docker checks for observable response and stdout contracts; Playwright for
  the demo action preservation case.
- **Target platform**: Existing server-rendered Qwik City application in the
  Bun HTTP runtime and its production Docker image.
- **Project type**: Web application.
- **Performance goals**: No new numeric budget. Use monotonic time and measure
  only until a `Response` is available; do not measure or claim full network
  transfer or SSR stream completion.
- **Constraints**: Preserve the full ordered media, static/precompressed,
  Qwik routing and not-found flow; response status, headers, body streams,
  cache, CSP, compression, range, origin and access-control behavior. Never
  inspect, buffer or clone bodies for logging. No raw URL/query, arbitrary
  path, header, cookie, body, credential, IP, user-agent, exception message,
  stack or object dump in records. Do not put logger use in application
  routes, loaders, actions, services or client code.
- **Scale and scope**: One record per production HTTP request, initially
  including health, static and media requests. No tracing, persistence,
  sampling or direct Azure integration.

## Constitution Check

The constitution is owner-ratified at version 1.1.0. This is an
owner-approved design assessment supported by recorded runtime probes;
implementation has not started.

| Principle                             | Disposition                                                                                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Commercial purpose                 | No change to public offering, messaging, enquiry flow or route destinations.                                                                                                           |
| II. Evidential integrity              | No copy or historical claim changes. Logs use an allowlist and must not expose visitor or credential data.                                                                             |
| III. Specification-driven development | The revised spec and plan record owner decisions, runtime evidence, architect review and owner approval; `tasks.md` is generated from these approved artifacts.                        |
| IV. Simplicity and maintainability    | One logger facade, one supported Qwik error middleware, and one outer HTTP boundary; no distributed logger calls or additional logging infrastructure.                                 |
| V. Architecture and contracts         | Retain Bun/Qwik/TypeScript and SSR-only output. Use the standard Qwik file plugin and the probe-verified AsyncLocalStorage bridge. The log schema is the only new output contract.     |
| VI. UX, accessibility and performance | Preserve current response/action semantics and streaming. Late stream failures can be diagnosed but cannot replace committed responses.                                                |
| VII. Security and isolation           | No Azure network client, secret exposure, permission, deployment or infrastructure change. Preserve production process-failure semantics.                                              |
| VIII. Verification and delivery       | Runtime probes verify HTTP outcomes, concurrent IDs, safe log output and production-only dependency resolution. Final Docker-image and implementation behavior checks remain required. |

**Planning gate**: Owner decisions are recorded in the revised spec and
supported plugin/pino behavior has focused disposable runtime evidence.
Accepted residual framework limitations remain in scope. Docker packaging is
not yet verified and remains a later implementation acceptance check.

**Post-design gate**: Architect review and owner approval are complete.
Implementation tasks are recorded in [tasks.md](tasks.md). Local
implementation is authorized within scope; release and deployment actions
remain unauthorized.

## Proposed design

```mermaid
flowchart LR
  I["Incoming request"] --> B["Bun fetch boundary<br/>ID + monotonic start"]
  B --> H["Existing ordered media/static/Qwik/fallback flow"]
  H --> Q["src/routes/plugin.ts<br/>onRequest wraps event.next()"]
  Q --> R["Response available"]
  Q -. "unexpected failure before commit" .-> E["Central safe error policy"]
  Q -. "allowlisted action marker" .-> D["action.failure"]
  E --> R
  R --> O["One HTTP outcome<br/>same request ID + elapsed time"]
  E --> L["Typed server logger"]
  D --> L
  O --> L
  L --> S["Pino JSON line on stdout"]
  P["Process failure handler"] --> L
  S -. "collected outside application" .-> A["Azure"]
```

The diagram excludes framework-swallowed errors, adapter responses outside
the supported catches, and errors after response commitment. These are
accepted limitations, not implementation gaps to close with broader coupling.

### Responsibilities and boundaries

1. **Logger facade**: a single server-only module owns the sole Pino instance,
   event types, allowlisted context construction, static safe messages and
   serialization. Do not export the raw Pino instance or import it elsewhere.
2. **Shared error policy**: one infrastructure handler classifies arbitrary
   thrown values into the finite safe categories in the schema and emits one
   `server.error` record. Both the Qwik plugin and outer Bun boundary call
   this same function. The caller adapts its safe result to the available
   response API; no boundary duplicates classification or logging.
3. **Qwik error middleware**: add the standard file-based global middleware
   at `src/routes/plugin.ts`, with `onRequest` wrapping `await event.next()`.
   Qwik discovers it and includes it in generated `serverPlugins`; do not
   manually construct or edit that list. A production probe confirmed the
   generated registration and downstream error interception. Re-throw
   expected Qwik control-flow exceptions unchanged. For an unexpected error
   visible to the plugin before response commitment, apply the shared policy
   and return a generic 500. After commitment, log the observed error but
   leave the selected response/status intact.
4. **Request context**: create one ID and monotonic start time at Bun ingress.
   Keep the outcome data in the fetch invocation's immutable local context
   and run dispatch inside Bun's `AsyncLocalStorage` request scope. A
   production probe verified 16 concurrent controlled failures retained
   distinct IDs across plugin error and HTTP records. Do not copy the ID into
   serialized `sharedMap`, use a mutable current-request global, or create a
   pending-request registry.
5. **HTTP outcome boundary**: wrap all existing `fetch` branches, including
   early media/static returns, and write exactly one outcome record when a
   `Response` is available or a terminal failure is known. Record the observed
   response status and response-ready duration. All 5xx outcomes use error
   severity, including intentional `ServerError` responses; only unexpected
   observable exceptions emit `server.error`. An exception escaping an
   early Bun branch uses the shared error policy and receives a generic 500
   where possible.
6. **Startup and process diagnostics**: emit `server.started` only after
   `Bun.serve` has successfully created the listener, using its actual bound
   port. Replace application-owned `console` diagnostics with the same
   facade. A process listener must not swallow a fatal failure: log using a
   verified flush/delivery strategy and retain the runtime's non-zero
   termination behavior. Test in disposable child processes. Do not attempt
   an HTTP response for process events.
7. **Demo action**: retain the expected `fail(503, { message })` response and
   existing page/dialog UX. Before returning it, put the safe constant
   `DEMO_ACCESS_LINK_UNCONFIGURED` in the request's `sharedMap`. After
   `await ev.next()`, the central plugin reads this marker and emits one
   `action.failure` record with the shared request ID. The marker must never
   enter the `fail` data, loader data, HTML or client state. The outer Bun
   boundary separately emits the 503 HTTP outcome. Do not throw or log from
   the route action.
8. **Development output**: provide a local built-Bun serve command that pipes
   structured output through the locally installed `pino-pretty` CLI using
   `--messageKey message`. Vite development log parity is not required.
   Production imports no pretty-printer and emits raw newline-delimited JSON.

### Owner decisions and remaining gates

The owner decisions on framework limitations, Qwik `ServerError` responses,
production-like Bun/Pino Pretty output, response-ready timing and SSR-only
rendering are recorded in [spec.md](spec.md). Focused runtime probes passed
for plugin discovery, request correlation/concurrency, Pino schema output,
HTTP statuses, error interception and sanitization.

Docker was unavailable during the probe assignment, so final image validation
remains an implementation acceptance check. The current working-tree
`adapters/bun/vite.config.ts` contains a pre-existing `build.ssg: null`
modification; it does not configure the Bun adapter's SSG behavior. An
authorized implementation must set `ssg: null` on
`bunServerAdapter({ ssg: null })` while preserving and reconciling that
existing change. This planning assignment does not alter source, dependencies
or lockfiles.

The architect reviewed this candidate and found no blocking findings. The
owner approved it for local implementation on 2026-12-14. This approval does
not authorize push, merge, publication, release, deployment or
infrastructure changes.

## Project Structure

### Documentation

```text
specs/006-server-logging/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── log-record.schema.json
```

The schema records the proposed stdout JSON-lines contract already described
in `spec.md` §6; it is not an Azure table schema. The approved feature is
ready for local implementation, subject to the tasks and acceptance gates
below.

### Application and verification areas

```text
src/entry.bun.ts                    # outer boundary around existing fetch flow
src/lib/server/                     # candidate server-only logger/error modules
src/routes/plugin.ts                # standard file-based Qwik middleware
package.json
bun.lock
test/lib/                           # focused logger and classification tests
test/routes/                        # request/action contract tests as suitable
playwright/                         # isolated demo-action preservation check
scripts/                            # isolated Bun process/container log checks
docker/Dockerfile                   # production-only dependency/output proof
```

Qwik discovers `src/routes/plugin.ts` and generates its `serverPlugins` list.
Do not manually edit that list or create a custom/duplicated adapter.

## Verification sequence

1. Preserve SSR-only rendering by passing `ssg: null` to
   `bunServerAdapter({ ssg: null })`; verify no route HTML is prerendered.
2. Use `src/routes/plugin.ts` with `onRequest` around `await event.next()`.
   Preserve Qwik control flow and the accepted visibility limitations; do
   not add application-wide logging or custom adapter coupling.
3. Generate one request ID and monotonic start time at Bun ingress; use
   `AsyncLocalStorage` to expose request context to the plugin. Verify
   concurrent isolation and ID reuse for error/outcome records.
4. Configure Pino with string-level formatting, ISO `timestamp`, and
   `messageKey: "message"`. Verify schema-valid JSON lines on stdout and
   built-Bun local formatting via `pino-pretty --messageKey message`.
5. Test the typed logger's event schema, safe field allowlist,
   malformed/cyclic metadata, non-Error throws and non-recursive logger
   failure handling.
6. Exercise page, not-found, health GET/HEAD, static/precompressed asset,
   media/range, compression and demo-action paths. Assert one HTTP outcome,
   actual status, expected severity, non-negative response-ready duration and
   unchanged response behavior.
7. Test unexpected loader/action/SSR failures visible to the plugin: one
   `server.error`, one HTTP outcome and a generic response before commitment.
   Verify intentional `ServerError` keeps its payload/status, emits only an
   error-severity HTTP outcome and no exception event. Do not claim coverage
   of framework-swallowed or adapter-converted errors; verify late failures
   do not trigger response replacement.
8. Use disposable secret canaries in URLs, queries, headers, bodies,
   redirects, environment and thrown errors. Assert prohibited values are
   absent from logs and generic 500 responses at supported boundaries.
9. Use isolated subprocess tests for uncaught exceptions and unhandled
   rejections; assert log delivery and the intended non-zero exit behavior.
10. Run the existing demo-unconfigured browser case to verify the 503 message
    and dialog, one `action.failure` record with
    `DEMO_ACCESS_LINK_UNCONFIGURED`, and the matching request ID. Assert the
    code is absent from action data and client state.
11. Build the production Docker image with production-only dependencies and
    verify its stdout and startup behavior. Docker was unavailable during
    planning, so this check remains outstanding.
12. After focused checks and independent review, run `bun run ci` on the
    integrated candidate. It removes `dist/`; ensure no concurrent build owns
    that directory.

## Complexity Tracking

No constitutional exception is proposed. Do not replace or fork the Qwik
adapter to capture framework-internal errors; that completeness work is
explicitly outside the owner-approved scope.
