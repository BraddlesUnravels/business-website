---
description: "Implementation tasks for button placement and restyle"
---

# Tasks: Button placement and restyle

**Input**: Approved feature requirements in `specs/005-button-placement-n-restyle/spec.md` and the implementation approach in `specs/005-button-placement-n-restyle/plan.md`.

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, and `quickstart.md`. The plan records that owner approval is outstanding; obtain that approval before application implementation.

**Tests**: The specification requires independent behavior checks, browser verification, and coverage of the preserved interaction contracts. Add focused tests where they establish semantic or user-visible behavior; do not add tests that merely assert style constants.

**Organization**: Tasks are grouped by the three user stories in `spec.md`.

## Phase 1: Setup

**Purpose**: The repository, application structure, dependencies, and test tooling already exist. No setup or dependency changes are required.

---

## Phase 2: Foundational preflight

**Purpose**: Establish a current, source-backed inventory and baseline before changing controls.

- [x] T001 Record every current in-scope control, source path, semantic root, visual role, owning state/handler, destination, and reuse/one-off/exclusion decision in `specs/005-button-placement-n-restyle/control-inventory.md`; run `bun run test.unit` and the relevant existing browser checks, capture representative screenshots under ignored `test-results/005-baseline/`, and record commands/results in the inventory.

**Checkpoint**: The live inventory—not the rough-outline count—determines which types are reused and can proceed to component work.

---

## Phase 3: User Story 1 - Maintain a consistent button system (Priority: P1, MVP)

**Goal**: Give every genuinely reused in-scope button type its own fixed-root component file and route each intended use through that component, without extracting one-offs or introducing a generic variant component.

**Independent Test**: Reconcile `control-inventory.md` against the live callers: every reused type maps to one dedicated file used by all intended callers; one-offs and exclusions remain with their current owners. Focused render tests confirm the fixed native root and caller-provided attributes/content are retained.

### Tests for User Story 1

- [x] T002 [US1] Add focused Qwik render tests for the verified reusable control components in `test/components/ui/button/button-components.test.tsx`, covering semantic roots, caller-supplied attributes/children, and the absence of nested interactive elements.

### Implementation for User Story 1

- [x] T003 [US1] Create one dedicated fixed-root component file under `src/components/ui/button/` for each genuinely reused in-scope type recorded in `specs/005-button-placement-n-restyle/control-inventory.md`; use separate link and command roots, explicit compatible props, and no generic multi-variant component or shared style-recipe file.
- [x] T004 [US1] Migrate every intended reused-type caller recorded in `specs/005-button-placement-n-restyle/control-inventory.md` to its dedicated component, preserving destinations, labels, caller-owned state, handlers/QRL ordering, attributes, and placement in the owning `src/components/` and `src/routes/projects/[slug]/index.tsx` files.
- [x] T005 [US1] Reconcile the completed caller mapping and record any verified one-offs and exclusions in `specs/005-button-placement-n-restyle/control-inventory.md`; confirm no reused type is left with independently maintained duplicate markup.

**Checkpoint**: Every reused type has a dedicated component and all of its intended callers use it; modal buttons and diagram tabs remain untouched.

---

## Phase 4: User Story 2 - Recognise action importance (Priority: P1)

**Goal**: Apply the existing approved palette and role hierarchy so primary, supporting, and utility controls are visually distinct and consistent without changing content or placement.

**Independent Test**: Review representative homepage, project, About, not-found, media, and gallery controls at the specified viewport widths. Confirm primary actions read as more prominent than supporting actions, utility controls do not resemble primary CTAs, focus/state treatments remain distinguishable, and there is no new clipping or page-level horizontal overflow.

### Tests for User Story 2

- [x] T006 [US2] Add browser assertions for role hierarchy, visible focus, relevant control states, and responsive overflow in `playwright/buttons.pw.ts`, using semantic locators and independent expectations from `specs/005-button-placement-n-restyle/spec.md`.

### Implementation for User Story 2

- [x] T007 [US2] Apply role-appropriate presentation using the existing theme palette to each reusable component in `src/components/ui/button/`; retain fixed semantic roots and preserve caller-owned state and behavior.
- [x] T008 [US2] Restyle in-scope one-off controls in their existing owners under `src/components/layout/`, `src/components/ui/`, and `src/routes/projects/[slug]/index.tsx`; keep one-offs local and leave modal buttons and diagram tabs unchanged.
- [ ] T009 [US2] Verify changed controls at 320, 375 or 390, 768, 1024, and 1440 CSS pixels; review visible focus, applicable contrast and target size, reduced motion, long labels, and overflow, then record results and any deviations in `specs/005-button-placement-n-restyle/control-inventory.md`.

**Checkpoint**: The approved palette and hierarchy are applied consistently, with utility controls distinct from primary actions and no new responsive or accessibility regression.

---

## Phase 5: User Story 3 - Continue using existing site controls (Priority: P1)

**Goal**: Preserve navigation, forms, menus, toggles, gallery behavior, no-script fallbacks, focus, and existing feedback through the refactor and restyle.

**Independent Test**: Exercise representative link, menu, form, toggle, gallery, floating-control, and keyboard journeys. Confirm destinations and actions match the baseline, gallery boundaries/focus/media lifecycle remain intact, protected demo behavior uses test-only configuration, no-script fallbacks remain available, and modal buttons/diagram tabs have no feature-caused changes.

### Tests for User Story 3

- [x] T010 [US3] Extend `playwright/buttons.pw.ts` to verify link destinations and native semantics, keyboard activation and visible focus, mobile-menu state/keyboard behavior, and representative pending/disabled/error states.
- [x] T011 [P] [US3] Extend `playwright/stacked-media-gallery.pw.ts` to verify gallery boundaries, 44-by-44 targets, `aria-disabled` behavior, selection/focus transfer, live-region feedback, and media lifecycle remain unchanged.
- [x] T012 [P] [US3] Extend `playwright/projects.pw.ts` to verify the protected demo form still submits through its existing server action and preserves configured redirect and unavailable behavior using test-only configuration.

### Implementation and regression verification for User Story 3

- [x] T013 [US3] Update the existing home link in `src/components/layout/site-header.tsx` to show the bordered `B/L` mark while retaining its `/` destination, accessible name, Qwik `Link`, and keyboard/pointer operation.
- [x] T014 [US3] Verify server-rendered markup and scripting-disabled fallbacks for changed routes and controls with the relevant checks in `playwright/buttons.pw.ts`, `playwright/stacked-media-gallery.pw.ts`, and `playwright/diagram-exhibit.pw.ts`; confirm diagram tabs and modal button files have no feature-caused changes.
- [x] T015 [US3] Exercise the demo form with the existing isolated Playwright test configuration in `playwright/theme-demo-unconfigured.config.ts` and its associated test case; do not contact the real demo destination or change the access boundary.

**Checkpoint**: In-scope controls preserve their established actions, semantics, destinations, states, focus behavior, server rendering, and no-script availability; excluded controls remain unchanged.

---

## Phase 6: Polish and integrated verification

**Purpose**: Reconcile acceptance coverage, inspect the complete change, and report actual verification outcomes.

- [x] T016 Update `specs/005-button-placement-n-restyle/control-inventory.md` with the final caller/component mapping, viewport and interaction evidence, excluded-control check, and any unresolved deviations against `specs/005-button-placement-n-restyle/spec.md`.
- [x] T017 Run `bun run ci` from `package.json`, inspect the complete diff against `specs/005-button-placement-n-restyle/spec.md` and `plan.md`, and record pass/fail/not-run results and any baseline failures in `specs/005-button-placement-n-restyle/control-inventory.md`.

---

## Dependencies and execution order

### Phase dependencies

- **Setup (Phase 1)**: No work is required; the project and tooling already exist.
- **Foundational preflight (Phase 2)**: T001 must finish before component boundaries or caller migrations are chosen.
- **User Story 1 (Phase 3)**: Depends on T001; complete T002 before T003/T004, then reconcile with T005.
- **User Story 2 (Phase 4)**: Depends on User Story 1. Complete T006 before styling; T007 and T008 can proceed in parallel because they edit the reusable-component files and one-off control owners respectively. T009 follows both.
- **User Story 3 (Phase 5)**: Depends on User Stories 1 and 2. Add regression coverage before T013; T011 and T012 can proceed in parallel with T010 because they use separate test files. Complete T014 and T015 before final verification.
- **Polish (Phase 6)**: Depends on all three stories; T017 is the final integrated check and cleans `dist/` as defined by `bun run ci`.

### User-story dependencies

- **User Story 1 (P1)**: Starts after the live inventory. It establishes component ownership and the completed caller mapping.
- **User Story 2 (P1)**: Follows User Story 1 because the shared components must exist before their final role-specific presentation is applied.
- **User Story 3 (P1)**: Follows the refactor/restyle so its regression checks exercise the integrated result; excluded modal and tab controls are checked only for preservation.

### Parallel opportunities

- User Story 2 tasks edit callers/components that may share source files; sequence T007 and T008 unless the inventory proves the exact files are disjoint.
- In User Story 3, T011 and T012 may run in parallel with T010 because each changes a different Playwright test file.
- Do not parallelize tasks that edit the same caller, component, test, or inventory file.

## Implementation strategy

### MVP

Complete T001-T005 (User Story 1), then independently validate that every reused in-scope type has a dedicated component file and every intended caller uses it. This is the smallest coherent maintainability increment; it is not acceptance of the full feature.

### Incremental delivery

1. Establish the live baseline and inventory.
2. Complete and reconcile reusable component files/callers (User Story 1).
3. Apply and verify role-appropriate visual treatments (User Story 2).
4. Verify behavior, SSR/no-script output, protected demo access, and excluded controls (User Story 3).
5. Run the integrated CI sequence, review the complete diff, and record actual evidence.

## Notes

- `[P]` denotes tasks in separate files with no unfinished-task dependency.
- Component filenames beyond the plan's candidates are selected only from the verified live inventory; do not group controls solely by similar classes or visual roles.
- Do not modify modal buttons, diagram tabs, routes, metadata, cache policy, public copy, dependencies, infrastructure, or release configuration.
- No commit, merge, publication, release, or deployment is included.
