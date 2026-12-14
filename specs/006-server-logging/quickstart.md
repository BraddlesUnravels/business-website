# Quickstart: Centralized Qwik Server Error Handling and HTTP Logging

**Status**: Validation guide for the owner-approved implementation. The SSR
and API implementation slices are in place; independent review, full
integrated CI and Docker/container validation passed on the approved
candidate. Release and deployment are not authorized.

## Prerequisites

- Use the repository-pinned Bun version (`bun@1.4.5`).
- For implementation verification, install only from the lockfile with
  `bun install --frozen-lockfile`.
- Use test-only environment values and disposable error fixtures. Never use
  real demo credentials or emit real visitor data into test logs.
- Use a local Docker build only; no release, Azure deployment or infrastructure
  change is part of this feature.

## Planned focused validation

For a locally formatted built-Bun server, run:

```sh
bun run build.docker
bun run serve:pretty
```

`serve:pretty` pipes application-owned stdout JSON through the development-only
Pino Pretty CLI. The `bun run serve` invocation banner may remain on stderr;
it is not part of the JSON stdout stream. Stop the server with the process
interrupt normally.

1. Run focused logger, error classification and request-context unit tests:

   ```sh
   bun run test.unit
   ```

   Schema cases must accept the documented records and reject missing
   `event`, an unknown `error_type`/`error_code`, unknown fields, a response
   outcome without `status_code`, and a failed outcome with a fabricated
   status. Every 5xx outcome, including an intentional `ServerError`, is
   error-level; only unexpected observable errors emit `server.error`.

2. Build the production server and run browser checks for the demo action:

   ```sh
   bun run build
   bun run test.e2e
   ```

   The existing isolated unconfigured-demo case must continue to observe the
   503 result, safe message and unavailable dialog. Assert exactly one
   correlated `action.failure` record with
   `DEMO_ACCESS_LINK_UNCONFIGURED`; verify the code is absent from the action
   response and client state.

3. Exercise the built Bun HTTP boundary for page, not-found, health GET/HEAD,
   static/precompressed asset, media/range, compression and demo-action paths.
   Assert one outcome record per request, status only when observed, and
   non-negative response-availability duration.

4. Trigger controlled loader, route-action and SSR failures. Assert one
   correlated central diagnostic and a generic 500 before response
   commitment. Verify intentional `ServerError` keeps its payload/status and
   generates no exception event. Framework-swallowed errors and
   adapter-converted responses remain accepted limitations; do not introduce
   adapter coupling or application-wide logging to capture them. Test late
   stream failures separately; they cannot replace a committed response.

5. Overlap requests with distinct controlled delays and reversed completion
   order. Assert unique ingress IDs, matching event correlation and no
   cross-request duration/state leakage.

6. Use disposable secret canaries in URL/query, headers, form data, redirects,
   environment and thrown errors. Assert prohibited values are absent from
   both JSON logs and diagnostic HTTP responses. Verify unknown `Error`
   subclasses and arbitrary non-`Error` throws map only to the approved safe
   categories.

7. Run isolated Bun child-process checks for uncaught exceptions and
   unhandled rejections. Assert one log event and the expected non-zero exit.

8. Verify local formatting with the built-Bun `serve` command and
   `pino-pretty --messageKey message`. Build a production-only Docker image
   and verify application-owned Pino stdout records are newline-delimited
   JSON without pino-pretty. Framework-owned adapter console output is an
   accepted exception. Docker image validation was unavailable during
   planning and remains outstanding.

After focused evidence and independent review, run the canonical full check:

```sh
bun run ci
```

This command removes `dist/`. Confirm output ownership before running it and
do not run it concurrently with another build. Record actual results.
Disposable planning probes are recorded in [research.md](research.md).
Implementation checks and their limitations are recorded in the work records;
independent review, integrated CI and container validation remain pending.
