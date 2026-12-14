---
description: "Implementation tasks for centralized Qwik server error handling and HTTP logging"
---

# Tasks: Centralized Qwik Server Error Handling and HTTP Logging

**Input**: Approved design documents in `specs/006-server-logging/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`,
`contracts/log-record.schema.json`, and `quickstart.md`.

**Owner approval**: The owner approved local implementation on 2026-12-14.
This does not authorize push, merge, publication, release, deployment or
infrastructure changes.

**Organization**: The spec states functional requirements and acceptance
criteria rather than numbered user stories. The story phases below group
those approved requirements into independently verifiable implementation
slices; they do not add requirements.

## Phase 1: Setup

**Purpose**: Add the approved logger dependencies and configure SSR-only
adapter behavior before feature implementation.

- [x] T001 [P] Add `pino@10.4.0` as a production dependency and `pino-pretty@13.2.0` as a development dependency in `package.json` and `bun.lock` using Bun 1.4.5.
- [x] T002 [P] Pass `ssg: null` to `bunServerAdapter({ ssg: null })` in `adapters/bun/vite.config.ts`, preserving the existing working-tree change, and verify the build does not prerender route HTML.

---

## Phase 2: Foundational

**Purpose**: Establish the single server logger and request-scoped context
required by all user stories.

**Checkpoint**: Complete setup and foundational tasks before user-story work.

- [x] T003 [P] Implement the server-only Pino facade and typed event constructors in `src/lib/server/logger.ts`, explicitly formatting string `level`, ISO `timestamp`, and `message`; add focused contract/privacy tests in `test/lib/server-logging.test.ts` against `specs/006-server-logging/contracts/log-record.schema.json`.
- [x] T004 [P] Implement immutable request-scoped `AsyncLocalStorage` context in `src/lib/server/request-context.ts` and concurrency tests in `test/lib/server-request-context.test.ts`; implement `RequestContext.requestId` and `RequestContext.startedAt` as defined in `specs/006-server-logging/data-model.md#requestcontext`.

---

## Phase 3: User Story 1 - Safe Centralized Error Handling (Priority: P1)

**Goal**: Unexpected errors visible at the approved Qwik/Bun boundaries are
classified once, logged safely, and converted to a generic response when a
response can still be selected; Qwik control flow and intentional
`ServerError` responses remain unchanged.

**Independent Test**: A controlled unexpected failure visible to the Qwik
plugin produces one safe `server.error` event and a generic 500 before
response commitment. An intentional `ServerError` preserves its status and
payload and produces no exception event. No raw error canary appears in
application-owned logs or the generic response.

### Implementation

- [x] T005 [US1] Implement the shared finite error classifier and response policy in `src/lib/server/error-handler.ts`, with unit cases in `test/lib/server-error-handler.test.ts` for built-in `Error` categories, unknown subclasses, non-Error throws, safe codes, and omission of messages/stacks.
- [x] T006 [US1] Implement the standard file-based `onRequest` middleware in `src/routes/plugin.ts`, wrapping `await event.next()`; preserve `AbortMessage` and intentional `ServerError`, handle unexpected errors once, and use the generic 500 path only before response commitment. Add middleware contract tests in `test/routes/server-plugin.test.ts`.
- [x] T007 [US1] Add a disposable Qwik runtime error fixture under `test/fixtures/server-logging/` and an execution harness in `scripts/check-server-logging-errors.ts` to verify controlled loader/action/SSR failures, safe responses, one error event, intentional `ServerError` preservation, and documented framework/post-commit limitations without shipping probe routes in production.

**Checkpoint**: The Qwik plugin and shared policy handle observable errors
without changing public Qwik control flow or expanding framework coupling.

---

## Phase 4: User Story 2 - Correlated HTTP Outcomes (Priority: P1)

**Goal**: Every production Bun response path produces one HTTP outcome with
the actual status, safe route/category and response-ready duration, correlated
to the ingress request ID.

**Independent Test**: Built-runtime requests through page, not-found, health,
static/media and error paths each produce exactly one correlated outcome.
Concurrent requests retain distinct IDs; returned 5xx outcomes are
error-level even when intentional. Response bodies and streaming behavior
remain untouched.

### Implementation

- [x] T008 [P] [US2] Wrap the complete ordered fetch flow in `src/entry.bun.ts` with one request boundary using `src/lib/server/request-context.ts` and `src/lib/server/error-handler.ts`; record actual returned status and response-ready duration once, including early media/static returns, without reading or buffering bodies or logging raw paths.
- [x] T009 [P] [US2] Add a built-Bun HTTP integration harness in `scripts/check-server-logging-http.ts` with assertions in `test/routes/http-logging.test.ts` for page 200, not-found 404, health GET/HEAD, static/precompressed and media/range responses, controlled failures, status/severity accuracy, response-ready timing, secret-canary absence and concurrent ID correlation.

**Checkpoint**: The outer boundary covers all existing response branches
without changing response, cache, compression, range or streaming behavior.

---

## Phase 5: User Story 3 - Safe Demo-Action Diagnostic (Priority: P2)

**Goal**: Missing demo-access configuration retains its existing 503 action
response and user-facing message while producing one safe, centrally emitted
`action.failure` record correlated to the HTTP outcome.

**Independent Test**: The existing unconfigured-demo browser flow retains the
503 message/dialog, emits one `DEMO_ACCESS_LINK_UNCONFIGURED` diagnostic with
the matching request ID, and does not expose the diagnostic code in action
data or client state.

### Implementation

- [x] T010 [P] [US3] Mark `DEMO_ACCESS_LINK_UNCONFIGURED` in the request's Qwik `sharedMap` before the existing `fail(503, …)` in `src/routes/projects/[slug]/index.tsx`; have `src/routes/plugin.ts` emit the allowlisted `action.failure` event after downstream processing, without logging or throwing in the action.
- [x] T011 [P] [US3] Extend `playwright/theme-demo-unconfigured.case.ts` to assert the preserved 503 UX, exactly one correlated diagnostic event, and absence of the diagnostic code from the action response and client state.

**Checkpoint**: The expected action failure remains an action result, not an
unexpected exception.

---

## Phase 6: User Story 4 - Operational Logs and Local Formatting (Priority: P2)

**Goal**: Startup and process diagnostics use the shared logger, fatal process
behavior is preserved, and local production-like Bun output is readable
without adding Pino Pretty to production.

**Independent Test**: Startup emits the actual bound port. Isolated child
process failures emit one safe event and exit non-zero. The local `serve`
command formats the same event fields with Pino Pretty; production-only
dependencies run without Pino Pretty.

### Implementation

- [x] T012 [P] [US4] Replace application-owned startup, uncaught-exception and unhandled-rejection console diagnostics in `src/entry.bun.ts` with the shared logger; preserve Bun's non-zero fatal behavior and verify delivery in `scripts/check-server-process-logging.ts` and `test/lib/server-process-logging.test.ts`.
- [x] T013 [P] [US4] Add a built-Bun local formatting command to `package.json` that pipes `bun run serve` stdout through `pino-pretty --messageKey message`, and document its use and expected stderr/stdout behavior in `specs/006-server-logging/quickstart.md`.
- [x] T014 [US4] Verify the local formatting command preserves schema fields and levels, and verify a production-only install serves without `pino-pretty`, using `scripts/check-server-logging-output.ts`.

**Checkpoint**: Process diagnostics and local formatting use the same event
contract; production Pino output remains raw JSON.

---

## Phase 7: Polish and Cross-Cutting Verification

**Purpose**: Verify the approved feature end-to-end, including production
packaging and independent review.

- [x] T015 Build the production-only image from `docker/Dockerfile` and verify application-owned stdout events are newline-delimited schema-valid JSON without a `pino-pretty` runtime dependency, using `scripts/check-server-logging-container.sh`.
- [x] T016 Obtain an independent review of the implementation against `specs/006-server-logging/spec.md` and `specs/006-server-logging/plan.md`; resolve findings and record the approved candidate in `.project/work-records/006-implementation-review.md`.
- [x] T017 Run the focused commands and full acceptance sequence in `specs/006-server-logging/quickstart.md` on the approved candidate, including `bun run test.unit`, `bun run test.e2e`, and `bun run ci`; record Docker availability and all skipped checks.

**T015 completed:** Docker/Colima was available at
`unix:///Volumes/NetacSSD/colima/default/docker.sock`. The production image
passed the `pino-pretty` absence check and the container stdout validator
accepted 3 newline-delimited schema-valid application log records, including
startup and HTTP events.

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: T001 and T002 are independent and can proceed in
  parallel.
- **Foundational (Phase 2)**: Starts after Setup. T003 and T004 are independent
  and can proceed in parallel.
- **User Story 1 (Phase 3)**: Depends on T003 and T004; T006 depends on T005,
  and T007 depends on the completed error policy and plugin.
- **User Story 2 (Phase 4)**: Depends on User Story 1 because the outer Bun
  boundary reuses its error policy. T009 can be authored in parallel with
  T008, then run against the completed boundary.
- **User Story 3 (Phase 5)**: Depends on User Stories 1 and 2 for the plugin,
  request context and HTTP outcome correlation. T011 can be authored in
  parallel with T010, then run against the completed action path.
- **User Story 4 (Phase 6)**: Depends on User Story 2 because it updates the
  same Bun entry. T013 can proceed in parallel with T012; T014 depends on both.
  User Stories 3 and 4 can proceed in parallel after User Story 2 if file
  ownership remains separate.
- **Polish (Phase 7)**: Depends on all four user stories.

### User-story dependency graph

```text
Setup -> Foundational -> US1 -> US2 -> (US3 || US4) -> Polish
```

### Parallel execution examples

- **Setup**: T001 (`package.json`, `bun.lock`) and T002
  (`adapters/bun/vite.config.ts`) are independent.
- **Foundational**: T003 (`src/lib/server/logger.ts`) and T004
  (`src/lib/server/request-context.ts`) edit separate modules and tests.
- **US1**: T005 must precede T006; T007 requires both, so there is no safe
  parallel implementation within this story.
- **US2**: Author T009's harness and assertions in parallel with T008's Bun
  boundary implementation; run it after T008.
- **US3**: Author T011's browser assertions in parallel with T010's action
  marker implementation; run after T010.
- **US4**: T012 and T013 edit different files and can proceed in parallel;
  T014 verifies both.

## Implementation Strategy

### MVP First

1. Complete Setup and Foundational tasks.
2. Complete User Story 1 and validate safe centralized error handling
   independently.
3. Stop for focused verification and review before proceeding to HTTP outcome
   coverage.

### Incremental delivery

1. Add User Story 2 and verify response outcomes and concurrent correlation.
2. Add User Story 3 and verify the existing demo action contract.
3. Add User Story 4 and verify lifecycle/process behavior and local formatting.
4. Complete Docker validation, full repository CI and independent review.

## Notes

- `[P]` marks tasks that edit separate files and have no dependency on
  incomplete work.
- Tasks reference `data-model.md` for constrained `RequestContext` fields.
- Preserve the accepted framework-swallowed, adapter-converted and
  post-commit limitations. Do not fork the adapter or add application-wide
  logging to improve theoretical coverage.
- The Qwik security/upgrade assessment is a separate follow-up; this feature
  does not upgrade Qwik or Qwik City.
- Do not push, merge, publish, release, deploy or change infrastructure under
  this task list.
