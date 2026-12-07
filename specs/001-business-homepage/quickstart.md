# Local execution and verification: Business website homepage

Use this document alongside [spec.md](spec.md), [plan.md](plan.md) and
[tasks.md](tasks.md). No production access is required or permitted.

## 1. Preflight and baseline

From the intended repository root, inspect the target (read-only):

```sh
git remote -v
git branch --show-current
git rev-parse HEAD
git status --short
bun --version
```

Confirm `business-website`, owner-approved scope, working tree and applicable
governance. Inspect local Spec Kit configuration/feature resolution, if
installed. Do not run an initialiser over existing files. Check `package.json`
for actual scripts and Bun pin. If the owner has not authorised work, stop at
this point. Never reset unrelated changes.

Once authorised, use the existing setup:

```sh
bun install --frozen-lockfile
bun run fmt.check
bun run lint
bun run build.types
bun run build
bun run test.unit
bun run test.e2e
```

Record baseline outcomes before changing application code. If Chromium is
missing, run `bunx playwright install chromium` with the pinned Bun version
only if authorised and needed in the local test environment.
The e2e suite builds and serves the production application with test-only
analytics/demo configuration. Preserve its stubs and existing fixtures.
Do not use production credentials or call the live demo.

For local visual inspection:

```sh
bun run dev
```

Open the URL printed by Vite. For production-rendered browser checks use the
existing test/runtime setup, not the dev server for Partytown. `bun run ci`
is an alternative integrated check when confirmed; it deletes `dist/` at the
end. Run individual gates for clear outcomes or rebuild for preview if needed.

## 2. Verification matrix

| Acceptance | Check / evidence                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SC-001     | Compare rendered DOM/text with original copy; check H01–H08 order, one H1, 3/9/6/15/4 counts, primary intro only, no placeholder/internal notes. Independently derive expected text from reference, not runtime data.                                                                                                                                                                                            |
| SC-002     | Follow hero/consultation/process CTA to contact, View my work to selected projects, shared nav from an existing detail page. Inspect verified `tel:`/`mailto:` hrefs and visible values. Do not actually place a call or send mail.                                                                                                                                                                              |
| SC-003     | Compare actual card identifiers, titles, order, flags, media and hrefs with baseline. Open representative existing route; confirm existing demo gate with test configuration; check verified repository links. Confirm one existing carousel in H07, compare its verified entries with the baseline, inspect the non-exclusive experience and consultation wording, and verify the other contact actions.        |
| SC-004     | Full-page screenshots at 390 (also check 375), 768, 1440 CSS px; wide if practical. Manually test 200% zoom/reflow, keyboard traversal, visible focus, mobile menu open/Escape/focus return, reduced motion and no unintended horizontal scrolling. Confirm long text is not clipped or hover-only; inspect the relocated carousel at each width and with reduced motion, including accessible technology names. |
| SC-005     | Inspect effective title, description and canonical handling. Audit shared recruitment remnants; report unresolved domain/sitemap/robots/release concerns.                                                                                                                                                                                                                                                        |
| SC-006     | Record final format, lint, strict types, build, unit and browser results with actual command outcomes. Compare baseline and new failures.                                                                                                                                                                                                                                                                        |
| SC-007     | Separate review of diff and requirements. Check approved copy outside the recorded H07 clarification unchanged, no dependency/lockfile, project data, media, analytics, demo gate, infrastructure or release edits outside scope. Provide preview and findings.                                                                                                                                                  |

Automated tests should assert observable behaviour at the lowest appropriate
layer. Use browser checks for focus, navigation and layout. Tests need not
assert every sentence individually when an independent complete copy review
provides better evidence. Do not delete existing assertions unless the
approved contract changed or the assertion was demonstrably wrong.

## 3. Handoff report (complete using actual evidence)

```markdown
# Homepage implementation review

- Repository / branch / base SHA / current SHA:
- Scope and approvals confirmed:
- Local preview URL or exact start commands:
- Changed files and rationale:
- Screenshots / browser dimensions / zoom / keyboard results:
- Spec and task IDs completed:
- Acceptance SC-001–007: PASS / FAIL / NOT RUN with evidence for each:
- Baseline failures and new regressions:
- Commands and actual exit status / PASS / FAIL / NOT RUN:
- Contact values verified from approved source (do not expose secrets):
- H07 carousel placement, baseline entry parity, accessibility, consultation context and provisional wording for owner review:
- Proposed copy consolidation (if any, separate diff; source unchanged):
- Retained project baseline and demo gate evidence:
- Shared identity and recruitment-remnant audit:
- Separate review findings, reviewer/pass and resolutions:
- Deferred items and remaining blockers:
- Ready for local owner acceptance? Yes / No, with reason:
- Production operations: none.
```

A failed or unrun required check prevents an unqualified acceptance statement.
Keep screenshots and logs local or in the agreed review location; do not
commit generated artifacts, private evidence or secret-bearing logs by default.
Stop for review after T030. Release requires a separate specification and
explicit authorisation.
