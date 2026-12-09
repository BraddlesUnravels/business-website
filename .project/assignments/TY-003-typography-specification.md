# TY-003 — Typography specification

- **Owner:** Coordinator, with Software Architect collaboration
- **Outcome:** An owner-approved specification and complete task set for semantic default elements,
  optional `as`, and theme-aligned sizing and tones, now including the
  owner-requested plan, quickstart, tasks, all-caller migration and durable
  focused test design. Documentation only.
- **Base SHA:** `a929afb7c68201adb073abba005be950f885b086`
- **Branch:** `refactor/typography-component`; local primary checkout.
- **Specification:** `specs/003-typography-refactor/spec.md`, revision 3,
  owner-approved 9 December 2026 together with all tasks T001–T025.
- **Plan:** `specs/003-typography-refactor/plan.md`, referenced delivery design
  for the approved specification/task set. Approval does not authorise
  implementation.
- **Owned paths:** Coordinator owns the specification, quality checklist,
  feature selector, this brief, register and coordinator work record, plus the
  subsequent requested feature planning artifacts.
  Architect owns only its work record; propose spec edits in the handoff.
- **Excluded paths:** Application code, tests, theme tokens, feature 001/002
  artifacts, deployment and infrastructure.
- **Dependencies:** Ratified constitution and current implementation inspected.
  No dependency on retired HP-001 assignments; retain those records as history.
- **Acceptance:** Exhaustive variant/element/size and tone mappings; optional
  override precedence; bounded caller migration; explicit preserved behaviour,
  edge cases and measurable acceptance; no implementation authority implied.
- **Checks:** Compare mappings with current source, theme tokens and callers;
  complete specification quality checklist and check changed-file formatting.
  Runtime CI is not required for this documentation-only assignment.
- **Original architect task (completed; historical scope):** Read this brief first, relevant governance and existing
  work records, then assess revision 1 against the baseline. Resolve concrete
  scope/contract ambiguities with recommendations, particularly header-text,
  tone migration, sizing versus line-height preservation, class precedence
  and accessibility. Do not edit application code or create a technical plan.
- **Architect handoff:** `.project/work-records/TY-003-software-architect.md`
- **Coordinator record:** `.project/work-records/TY-003-coordinator.md`
- **Release conditions:** Specification/task approval is recorded; explicit
  authority and candidate/ownership checks are still required before implementation;
  no commits, push, merge, publication, release or infrastructure work.
