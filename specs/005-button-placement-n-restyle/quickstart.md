# Quickstart: Button placement and restyle

The complete implementation scope is owner-approved. This assistant is not
the implementer; another authorized implementer should use this guide after
the plan and actionable tasks are approved.

## Prerequisites

- Use the repository-pinned Bun version (`bun@1.4.5`).
- Install dependencies from the lockfile with `bun install --frozen-lockfile`.
- Confirm the current branch, base, worktree and feature approval before
  editing. Preserve unrelated work.
- Use only the test-only demo configuration. Do not contact the real protected
  demo.

## Focused verification

1. Run focused unit/render tests for any changed pure logic or rendered
   contract:

   ```sh
   bun run test.unit
   ```

2. Build the production site and run the existing browser suite:

   ```sh
   bun run build
   bun run test.e2e
   ```

3. Confirm each reused button type has its own component file and every
   planned caller uses it; verify there is no generic multi-variant button.
   Confirm modal-button and diagram-tab files/behaviors remain untouched.
4. Inspect raw built-site HTML before JavaScript: links and commands retain
   their native roots, accessible names and public attributes; existing
   no-script fallbacks remain present; component reuse has not moved or
   reordered caller-owned handlers.
5. In the browser, verify the live control inventory at 320, 375 or 390, 768,
   1024 and 1440 CSS pixels. Check pointer and keyboard operation, visible
   focus, current palette, long labels, mobile-menu behavior and no-script
   content.
6. Verify gallery boundaries, 44×44 hit areas, active media behavior,
   focus transfer and existing handler order. Verify native demo submission
   only with isolated test configuration.
7. Compare the final inventory with the baseline and record every deliberate
   exclusion and any approved exception.

## Integrated verification

After focused evidence and an independent review, run the canonical sequence:

```sh
bun run ci
```

`bun run ci` removes `dist/` at the end. Confirm output ownership before
running it and do not run it concurrently with another build. Record actual
passes, failures, skipped checks and baseline differences; do not infer
success from an unrun command.
