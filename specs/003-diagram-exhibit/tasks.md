# Tasks: Reusable diagram exhibit

**Input**: [spec.md](spec.md), [plan.md](plan.md),
[research.md](research.md), [data-model.md](data-model.md),
[UI contract](contracts/exhibit.md), [quickstart.md](quickstart.md).

**Status**: Owner-approved T001–T017 and linked design on 2026-12-10; local
implementation is authorised but paused at the owner's direction until
resumed. No commit, integration, publication or release is authorised.
Do not mark checks complete without evidence.

Tests are required, but use the smallest durable set that proves the important
behaviours; no minimum count or coverage target is intended. `[P]` marks only
disjoint writers against an agreed shared contract.

## Phase 1: Setup

- [x] T001 Confirm owner approval of `specs/003-diagram-exhibit/spec.md`, `specs/003-diagram-exhibit/plan.md` and this task list plus separate implementation authority; record branch, remotes, HEAD, worktree and 001/002 ownership/baseline in an assignment work record under `.project/work-records/`. Stop if authority or overlapping work conflicts.
- [x] T002 Verify both reference hashes and reviewer access using `specs/003-diagram-exhibit/spec.md` and `specs/003-diagram-exhibit/quickstart.md`; capture current homepage content, links, behaviour and representative visual baseline without changing existing evidence.
- [x] T003 Run the applicable existing baseline checks in `specs/003-diagram-exhibit/quickstart.md`; record PASS/FAIL/NOT RUN and distinguish missing prerequisites or pre-existing failures from regressions.

## Phase 2: Foundation

- [x] T004 Define and validate the contract in `src/components/ui/diagram-exhibit-model.ts`: implement [data-model.md](data-model.md)'s `Exhibit.heading`, `Exhibit.counter`, `Exhibit.diagrams`, `Diagram.id`, `Diagram.tabLabel`, `Diagram.title`, `Diagram.description`, `Diagram.canvas`, `Diagram.items`, `Diagram.note`, `Diagram.footerLabel` and `Diagram.link`; also `Paint.id`, `Paint.kind`, `Paint.geometry`, `Paint.style`, `Connection.id`, `Connection.points`, `Connection.from`, `Connection.to`, `Connection.style`, `Connection.arrow`, `PaintStyle.fill`, `PaintStyle.stroke`, `PaintStyle.text`, `CanvasStyle.background` and `CanvasStyle.layers`. Preserve omissions and zero, identify invalid fields explicitly and do not render invalid diagrams.
- [x] T005 [P] Implement ordered data-driven shapes, positioned text, boundaries and explicit connections with independent paint/arrow/canvas styling, defaults, alpha and instance-safe SVG identifiers in `src/components/ui/diagram-exhibit.tsx`, using the T004 contract and the reference map in `specs/003-diagram-exhibit/data-model.md`.
- [x] T006 Add focused, independently expected contract/render checks in `test/components/ui/diagram-exhibit.test.tsx` for styling independence, omission versus zero, embedded/stop/layer alpha compositing, paint order, endpoints, invalid data and references; use Qwik server rendering to verify invalid definitions report errors without success-shaped artwork. Verify T004/T005 without testing trivial accessors or deriving expected values from production definitions.

## Phase 3: User Story 1 — Understand the work visually (P1)

**Goal**: Show the three accurately reproduced reference examples and
appropriate notes and case-study destinations.

**Independent test**: Compare each diagram and its content against the
hash-verified reference, and follow each displayed destination.

- [x] T007 [P] [US1] Author the three ordered data definitions in `src/content/diagram-exhibits.ts` using the T004 contract and exact artwork in the owner-supplied brief and HTML, with paths and SHA-256 hashes in `specs/003-diagram-exhibit/spec.md`; use `src/content/catalog.ts` for intended routes and retain unapproved copy as proposed.
- [x] T008 [US1] Compose the reusable exhibit into `src/components/ui/home-page-header.tsx` without removing or reordering existing copy, proof points, actions or routes; apply the reference's final exhibit cascade and configurable heading/counter, translating the prototype's pressed-state styles to the enhanced tab's selected state.
- [x] T009 [US1] Add focused reference and homepage checks in `playwright/diagram-exhibit.pw.ts` and compare screenshots/computed selected and inactive styles to `specs/003-diagram-exhibit/research.md` and the independent source; smoke-check all three intended routes and omit unavailable or unapproved links.

## Phase 4: User Story 2 — Explore with different devices and input methods (P1)

**Goal**: Preserve sequential server/no-JavaScript content and progressively
enhance to accessible tabs with usable narrow-screen inspection.

**Independent test**: Exercise no-JavaScript, enhancement, keyboard, touch,
focus and assistive-technology paths on the built site at the specified widths.

- [x] T010 [US2] Implement sequential SSR and progressive tab enhancement in `src/components/ui/diagram-exhibit.tsx` per `specs/003-diagram-exhibit/contracts/exhibit.md`, including delayed enhancement focus preservation, automatic arrow/Home/End activation, named descriptions and isolated IDs/state.
- [x] T011 [US2] Render two actual enhanced exhibit instances together using Qwik `createDOM` and `userEvent` in `test/components/ui/diagram-exhibit.test.tsx`; operate each and independently assert selected panels and unique IDs/references. If the test platform cannot activate the real component, record a blocker and seek an isolated test-only fixture rather than testing a stand-in or exposing a production route.
- [x] T012 [P] [US2] Extend `playwright/diagram-exhibit.pw.ts` with a small durable browser set for initial SSR, JavaScript disabled, delayed enhancement and focus, keyboard selection and association, tab-panel focus with no link, and touch/pointer; use `playwright/support/test.ts` and independent assertions.
- [ ] T013 [US2] Evaluate the proportional inspection candidate at 320 and 375 or 390 CSS pixels in `specs/003-diagram-exhibit/quickstart.md`, plus 768/1280 layout, reduced motion, contrast, focus and a named assistive-technology check; record evidence and pause for the owner's decision if the mobile approach is too complicated or fails usability. (Mobile legibility done in 003-R4: compact layouts and a validated 10px minimum, developer decision 2026-12-10; contrast, focus and the named assistive-technology check remain open.)

## Phase 5: User Story 3 — Author another exhibit without custom artwork (P1)

**Goal**: Prove reuse using independently authored data and boundary inputs.

**Independent test**: Render an unrelated two-diagram set without renderer
changes, including distinct appearance and an explicit elbow.

- [x] T014 [P] [US3] Complete focused custom-data, empty/single/many, long-label, optional-link and duplicate/invalid-reference checks in `test/components/ui/diagram-exhibit.test.tsx` using `specs/003-diagram-exhibit/data-model.md` and `specs/003-diagram-exhibit/contracts/exhibit.md`; avoid duplicating T006/T011.

## Phase 6: Integrated verification and handoff

- [x] T015 Run the focused commands and built-runtime, visual, link and accessibility checks in `specs/003-diagram-exhibit/quickstart.md`; report SC-to-evidence results, authoring errors, mobile trade-offs, missing checks and baseline versus new failures.
- [x] T016 Obtain a separate review of the exact candidate against `specs/003-diagram-exhibit/spec.md`, resolve in-scope findings, rerun affected checks and record any explicitly accepted limitations. Review the public notes, claims and disclosure separately with the owner before publication.
- [x] T017 After candidate review, inspect output and port ownership, run `bun run ci` on the integrated candidate as described in `specs/003-diagram-exhibit/quickstart.md`, and hand back the candidate, review, checks and unresolved decisions without committing, merging or releasing.

## Dependencies and execution order

```mermaid
flowchart LR
  setup["T001–T003: authority and baseline"] --> model["T004: contract"]
  model --> renderer["T005–T006: renderer and tests"]
  model --> content["T007: reference data"]
  renderer --> home["T008–T009: homepage and reference"]
  content --> home
  home --> enhance["T010–T011: enhancement and isolation"]
  enhance --> browser["T012: browser checks"]
  enhance --> reuse["T014: reuse checks"]
  enhance --> mobile["T013: mobile and accessibility"]
  browser --> verify["T015–T017: evidence and review"]
  reuse --> verify
  mobile --> verify
```

T005 and T007 may run concurrently after T004 only with separate file
ownership and an agreed contract. T006 follows T005. T008 waits for both
renderer and content. T010 edits the same component as T005 and follows it;
T014 follows T011 because they share the unit test file. After T011, T012 and
T014 can run concurrently in disjoint files. Owner decisions on mobile views
block only affected work; editorial approval gates publication.

## Implementation strategy

The smallest useful local increment is the foundation plus the first story,
but it is **not** feature acceptance or release: all three P1 stories,
including accessibility and reusable-data verification, are required for
the owner's stated success criterion.

## Completion

Owner accepted the feature with limitations on 2026-12-10. T011 and T013
remain open as owner-accepted limitations; see
`.project/work-records/003-acceptance-sign-off.md`. 003-R4 then completed
T011 (two instances operated with `createDOM` and `userEvent`) and the mobile
legibility part of T013. 003-R4 was independently reviewed and signed off
with full CI passing; T013's named assistive-technology, contrast and focus
checks remain open as owner-accepted limitations.
