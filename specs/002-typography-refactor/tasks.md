# Tasks: Semantic, theme-aligned Typography

**Input**: [spec.md](spec.md), [plan.md](plan.md),
[research.md](research.md), [data-model.md](data-model.md),
[UI contract](contracts/typography.md), [caller inventory](caller-inventory.md),
[test plan](test-plan.md), [quickstart.md](quickstart.md).

**Status**: All tasks T001–T025 are owner-approved, 9 December 2026; see
[specification approval](spec.md#approval). Approval includes their referenced
delivery design, colour decisions and bounded exception to the theme feature.
The owner subsequently authorised local execution on 10 December 2026.
Checkboxes below record verified execution; evidence is in
[TY-003-coordinator.md](../../.project/work-records/TY-003-coordinator.md).
Commits, push, merge, publication and release remain unauthorised.

Tasks cover every inventoried source use, including deliberate no-edit
dispositions. Tests are required by the spec and owner follow-up, but must
remain the small durable set in `test-plan.md`, not a test per caller.
`[P]` marks only disjoint source-file migrations after their shared prerequisite.

## Phase 1: Setup

- [x] T001 Verify the owner approval recorded in `specs/002-typography-refactor/spec.md#approval` for the specification, this task set and their referenced `specs/002-typography-refactor/plan.md` delivery design, colour-ledger decisions and bounded exception to the theme feature; obtain explicit implementation authority and record constitution, branch/remotes/HEAD and overlapping ownership checks in `.project/work-records/TY-003-coordinator.md`; stop affected work if any authority or candidate conflict remains.
- [x] T002 Refresh every source use/import/alias/spread and per-use decision in `specs/002-typography-refactor/caller-inventory.md`; confirm the applicable theme candidate without editing its artifacts, and capture baseline semantics/effective styles/routes/contrast surfaces using `specs/002-typography-refactor/quickstart.md`. Preserve concurrent work and existing ignored outputs.
- [x] T003 Run the applicable baseline focused unit, type and browser checks from `specs/002-typography-refactor/quickstart.md` using the pinned Bun; record PASS/FAIL/NOT RUN and missing prerequisites versus reproducible failures in `.project/work-records/TY-003-coordinator.md`, excluding the not-yet-created typography browser suite from baseline selection.

## Phase 2: Foundational

**Purpose**: Establish the presentation baseline before changing shared code.

- [x] T004 Characterise retained variant styles and merge behaviour of `src/components/ui/typography.tsx` and `src/lib/tw-merge.ts`, especially custom sizes removing earlier leading; record independent baseline expectations and representative real-caller targeting in `specs/002-typography-refactor/caller-inventory.md` and `.project/work-records/TY-003-coordinator.md`. Use `specs/002-typography-refactor/test-plan.md` to avoid duplicate helper tests, production-map-derived expectations or speculative helper changes.

## Phase 3: User Story 1 — Use meaningful defaults (P1)

**Goal**: Documented variant defaults without redundant element choices.

**Independent test**: D1's small literal table proves the 11 mappings and
omitted-prop body paragraph behaviour; no route or copy fixture is necessary.

- [x] T005 [US1] Extend the existing suite in `test/components/ui/typography.test.tsx` with D1 from `specs/002-typography-refactor/test-plan.md`, and begin C1 in `test/components/ui/typography.types.tsx` with supported variants and rejected `header-text`/unknown variant cases; retain already-passing behaviour and demonstrate the removed value is currently accepted before fixing it.
- [x] T006 [US1] Implement `data-model.md`'s `TypographyProps.variant` contract from `specs/002-typography-refactor/data-model.md` in `src/components/ui/typography.tsx`: update the closed union/exhaustive records and preserve retained variant presentation. Do not remove theme tokens or introduce a new sizing option.
- [x] T007 [US1] Run D1 and the compile-only variant cases through the focused unit/type commands in `specs/002-typography-refactor/quickstart.md`; record default-element/size and preserved-style outcomes in `.project/work-records/TY-003-coordinator.md`. This is a local demonstrable increment, not release authority.

## Phase 4: User Story 2 — Override semantics independently (P1)

**Goal**: All supported native elements retain presentation, attributes and
projected content.

**Independent test**: D2 renders one representative style across the nine
elements and checks the wrapper-free output and supported attributes.

- [x] T008 [US2] Add D2 to `test/components/ui/typography.test.tsx` and extend C1 in `test/components/ui/typography.types.tsx` for valid h4–h6 and rejected unsupported elements; use local content/attribute fixtures and no full DOM snapshots, per `specs/002-typography-refactor/test-plan.md`.
- [x] T009 [US2] Implement/preserve `TypographyProps.as`, `TypographyProps.attributes` and `TypographyProps.children` as defined in `specs/002-typography-refactor/data-model.md` in `src/components/ui/typography.tsx`; keep native-element resolution independent from presentation, the existing attribute boundary and Qwik Slot, without wrappers, aliases or unsafe type casts.
- [x] T010 [US2] Run the focused component/type checks in `specs/002-typography-refactor/quickstart.md`; verify all nine overrides, every supported attribute, projected ordering and unchanged presentation using D2, and record results in `.project/work-records/TY-003-coordinator.md`.

## Phase 5: User Story 3 — Choose theme-aligned presentation (P1)

**Goal**: Semantic theme roles, deterministic customisation and all-caller
migration without unrelated application changes.

**Independent test**: D3/D4 and B1/B2 establish theme/merge behaviour; R1 protects
the few caller-specific semantic/colour integrations. The inventory and manual
acceptance evidence cover every source use without a brittle caller-count test.

- [x] T011 [US3] Add D3/D4 to `test/components/ui/typography.test.tsx`, complete C1's tone/alignment rejections in `test/components/ui/typography.types.tsx`, and add only missing R1 assertions in `test/components/ui/homepage.test.tsx`, `test/components/ui/media-player.test.tsx` and `test/components/ui/project-page/project-page.test.tsx`, following `specs/002-typography-refactor/test-plan.md`. Demonstrate relevant tone/alignment/context failures before their fixes; do not generate combination grids or repeat existing coverage.
- [x] T012 [US3] Implement `TypographyProps.tone`, `TypographyProps.align` and `TypographyProps.class` from `specs/002-typography-refactor/data-model.md` in `src/components/ui/typography.tsx`; keep literal theme-backed classes and caller classes last, preserving the unique-situation escape hatch in `specs/002-typography-refactor/contracts/typography.md`. Reuse `src/lib/tw-merge.ts` unchanged unless a focused required case proves a defect; fix only that demonstrated defect if needed, without dependency or theme changes.
- [x] T013 [P] [US3] Migrate all 31 homepage uses in `src/components/ui/home-page-header.tsx` and `src/components/ui/homepage/sections.tsx` according to `specs/002-typography-refactor/caller-inventory.md`: standard tones, redundant overrides, proof paragraphs, responsive hero sizes, nested accent treatment and the intentional success-note shade. Add only the optional stable native-container ID needed by the focused browser test; preserve copy, actions and native control styling.
- [x] T014 [P] [US3] Apply all 17 project-list/card dispositions in `src/components/ui/project-display/feature-list.tsx`, `src/components/ui/project-display/experience-list.tsx`, `src/components/ui/project-display/feature-card.tsx` and `src/components/ui/project-display/project-card.tsx` from `specs/002-typography-refactor/caller-inventory.md`; preserve custom type details, meaningful h2/h3/span overrides, icon/motion semantics and no-edit rows, and implement only the approved supporting-card accent correction.
- [x] T015 [P] [US3] Apply all five section-heading/footer dispositions in `src/components/ui/section-heading.tsx` and `src/components/layout/site-footer.tsx` from `specs/002-typography-refactor/caller-inventory.md`; preserve IDs, conditional descriptions and nested ABN styling while removing redundant legacy foreground overrides.
- [x] T016 [P] [US3] Apply all ten detail dispositions in `src/components/ui/project-display/stat-card.tsx`, `src/components/ui/project-page/header.tsx`, `src/components/ui/project-page/section.tsx`, `src/components/ui/project-page/technologies.tsx`, `src/components/ui/project-page/reflection.tsx` and `src/components/ui/project-page/related-links.tsx` from `specs/002-typography-refactor/caller-inventory.md`; preserve effective leading, bespoke type treatments, native elements and meaningful overrides, explicitly set soft bullet/step tones, and verify already-standard header output without unnecessary edits.
- [x] T017 [P] [US3] Apply the caption disposition in `src/components/ui/media-player.tsx` from `specs/002-typography-refactor/caller-inventory.md`; explicitly select muted tone without changing caption's span, outer figcaption ID, video description relationship, playback, loading or errors.
- [x] T018 [US3] Implement only B1/B2 in `playwright/typography.pw.ts` using `./support/test` and `specs/002-typography-refactor/test-plan.md`; use actual migrated callers, isolated token/style probes, independent expected values and scoped semantic/ID locators. Do not add a public fixture route, fixed palette/pixel snapshots, full class-string assertions or live-service dependencies.
- [x] T019 [US3] Audit all migrated and no-edit rows in `specs/002-typography-refactor/caller-inventory.md`; account for any new callers and removed names, confirm retained exceptional styling and complete the colour-change ledger. Inspect coupled expectations in `test/components/layout/site-footer.test.tsx` and `playwright/theme-foundation.pw.ts` and adjust only genuinely changed contracts; do not weaken valid content, navigation or media assertions.

## Phase 6: Verification and handoff

- [x] T020 Run the combined focused unit/type/browser commands in `specs/002-typography-refactor/quickstart.md`; verify each new test detects its intended failure, consolidate duplicate coverage and record actual results in `.project/work-records/TY-003-coordinator.md`.
- [x] T021 Complete all affected route checks at 320/768/1280, before/after type/semantic comparisons, actual changed-pair WCAG contrast, screenshots and original keyboard/link/media paths from `specs/002-typography-refactor/quickstart.md`; record evidence against every inventory context in `.project/work-records/TY-003-coordinator.md`. Escalate an inaccessible pair outside approved caller fixes rather than redesigning tokens.
- [x] T022 Run `bun run ci` and whitespace checks from `specs/002-typography-refactor/quickstart.md`; record baseline versus new failures, prerequisites and PASS/FAIL/NOT RUN in `.project/work-records/TY-003-coordinator.md`, preserving unrelated outputs and acknowledging CI's `dist/` cleanup.
- [x] T023 Review tracked/untracked changes against `specs/002-typography-refactor/spec.md`, `specs/002-typography-refactor/plan.md` and `specs/002-typography-refactor/caller-inventory.md`; verify no unintended copy, route, theme-value, font, dependency, demo-boundary, media, analytics or release changes and no unaccounted caller.
- [x] T024 Obtain a separate review of the exact final candidate against `specs/002-typography-refactor/spec.md` and `specs/002-typography-refactor/test-plan.md`; resolve in-scope findings, rerun affected checks and record candidate identity and resolutions in `.project/work-records/TY-003-coordinator.md`. Owner-approved authority is still required for any integration.
- [x] T025 Deliver the FR/SC-to-evidence mapping, final caller dispositions, approved colour changes, changed paths, baseline/final outcomes, screenshots/contrast and review status in `.project/work-records/TY-003-coordinator.md`; update only evidence-backed checkboxes in `specs/002-typography-refactor/tasks.md` and stop for owner acceptance without commit, push, merge or release.

## Dependencies and execution order

```text
T001 → T002 → T003 → T004
                      ↓
              T005 → T006 → T007       US1
                              ↓
                      T008 → T009 → T010       US2
                                      ↓
                              T011 → T012
                                        ├─ T013 ─┐
                                        ├─ T014 ─┤
                                        ├─ T015 ─┼→ T018 → T019    US3
                                        ├─ T016 ─┤
                                        └─ T017 ─┘
                      T019 → T020 → T021 → T022 → T023 → T024 → T025
```

T001 is an execution gate, not authority to approve the feature on the owner's
behalf. Baseline capture precedes changes. Stories are independently testable
but share `typography.tsx` and its test files, so implement them sequentially:
US1, then US2, then US3. Do not parallel-edit those files.

After T012, T013–T017 may run in parallel with disjoint ownership: homepage;
four project-list/card files; section-heading/footer; six detail files; and
media-player. They must not concurrently edit the shared inventory or test
files; T019 consolidates their evidence. This identifies an opportunity, not
an instruction to spawn agents.

Parallel examples by story: US1 and US2 have no safe source-edit parallelism
because each changes the same component/contract tests; keep their short
sequences serial. For US3, homepage T013 and media T017 are independent after
T012. Browser authoring T018 follows migrations so stable real-caller targets
are available. A finding or later source change invalidating earlier evidence
requires the relevant checks/review to be refreshed before T025.

## Requirement coverage

| Requirement | Implementing/verification tasks   |
| ----------- | --------------------------------- |
| FR-001      | T005–T007, T013–T016, T019        |
| FR-002      | T005–T010, T013–T018              |
| FR-003      | T011–T019, T021                   |
| FR-004      | T011–T014, T019                   |
| FR-005      | T002, T004, T006, T012–T021, T023 |
| FR-006      | T008–T012, T018, T020             |
| FR-007      | T002, T013–T019, T021, T023       |
| FR-008      | T002, T018, T020–T025             |
| FR-009      | T001, T004, T012–T019, T023–T025  |
| SC-001      | T005–T007, T019–T020              |
| SC-002      | T008–T010, T020                   |
| SC-003      | T011–T019, T020                   |
| SC-004      | T018, T021                        |
| SC-005      | T002, T013–T019, T021, T023       |
| SC-006      | T004–T012, T018, T020–T025        |

Constrained-field implementing citations are explicit in T006
(`TypographyProps.variant`), T009 (`TypographyProps.as`,
`TypographyProps.attributes`, `TypographyProps.children`) and T012
(`TypographyProps.tone`, `TypographyProps.align`, `TypographyProps.class`),
all referencing `data-model.md`. No database or state tasks are applicable.

## Implementation strategy

First prove the default mapping (US1) as the smallest local increment; then
prove semantic overrides (US2); finally migrate the semantic presentation
contract and every caller (US3). Do not ship a partially migrated contract.
Use few contract-focused tests, reuse existing broader suites, and keep all-route
visual/contrast inspection as recorded acceptance evidence. The complete feature
requires every story and required check, plus separate review and owner
acceptance; the MVP label does not authorise deployment.
