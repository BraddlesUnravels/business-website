# Implementation Plan: Reusable diagram exhibit

**Branch**: `feat/diagram-component` | **Date**: 2026-12-10 |
**Spec**: [spec.md](spec.md)

**Status**: Owner-approved on 2026-12-10 with the specification, tasks and
linked design. Local implementation is authorised but paused at the owner's
direction until resumed. Commits, integration, publication and release remain
unauthorised.

## Summary

Build one reusable data-driven diagram exhibit, reproduce the three supplied
examples and compose it in the current homepage header. Render all examples
in the initial response; progressively enhance to accessible tabs. Meet the
specification with a small, durable set of risk-focused tests and explicit
browser, visual and assistive-technology evidence rather than a test-count
target. The mobile inspection approach is an experiment with an owner-decision
gate, not approval of alternate artwork.

## Technical Context

- **Language and dependencies**: strict TypeScript 6.0.2, Qwik/Qwik City
  1.20.4, Tailwind CSS 4.3.5, Bun 1.4.5 as pinned; no new dependencies.
- **Storage**: checked-in typed site content; no database or external service.
- **Testing**: Vitest/Qwik `createDOM`, Playwright against the production Bun
  build, independent reference comparisons and named assistive-technology
  checks. See [quickstart.md](quickstart.md).
- **Target**: server-rendered, progressively enhanced website in representative
  desktop and mobile browsers; scripting-disabled content remains usable.
- **Performance**: preserve existing loading and Qwik resumability; no invented
  numerical budget. Record any meaningful loading change during review.
- **Scope**: one reusable exhibit, three reference examples and one homepage
  integration; no diagram editor, automatic layout, new case-study routes,
  backend, font dependency, broader homepage rewrite or release.
- **Baseline**: branch `feat/diagram-component`, HEAD
  `fce7af2ae7e2ab19b861a1ebb573ff1a812cd0d5`; the worktree includes the
  owner's draft constitution amendment and this untracked feature directory.
  Recheck branch, remotes, worktree and overlapping 001/002 work before any
  implementation; preserve all concurrent changes.
- **Reference**: the two local files and SHA-256 hashes in [spec.md](spec.md)
  matched during planning. They are not distributed with a checkout; every
  implementer and visual reviewer must obtain hash-matching copies. Use the
  HTML's final CSS cascade, not the brief's earlier colour summary; see
  [research.md](research.md).

## Constitution Check

Version 1.0.0 is ratified; the requested 1.1.0 Mermaid amendment remains a
draft pending ratification. Apply the requested Mermaid preference in this
documentation where it reduces text. This is a proposed design check, not
proof that implementation or acceptance has passed.

| Principle                  | Proposed disposition                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I Commercial purpose       | Visual evidence supports prospective clients; existing homepage content and actions remain.                                                                                    |
| II Evidence                | The reference's new public notes, quantitative claims and disclosures remain proposed and require owner editorial approval before publication.                                 |
| III Specification          | Separate approved feature; owner authorised local implementation but paused work. Cross-artifact review remains required. Existing 001 scope remains historical and unchanged. |
| IV Simplicity              | One ordered data contract and renderer; no editor, automatic layout, new dependency or speculative system.                                                                     |
| V Contracts                | [Data model](data-model.md) owns authoring fields, validation and defaults; catalogue remains owner of current destinations. Preserve omitted values and zero opacity.         |
| VI UX                      | Initial sequential SSR content, enhanced keyboard tabs, focus preservation, named descriptions, responsive/mobile exploration and actual browser checks are required.          |
| VII Security and isolation | Constrained structured input, no arbitrary markup, explicit invalid-data errors, no deployment, no employer-repository edits.                                                  |
| VIII Verification          | Risk-focused tests, independent expectations, reference and built-runtime checks, separate review and explicit reporting; missing evidence blocks unqualified acceptance.      |

**Pre-design gate**: no constitutional exception proposed. The owner approved
the feature and authorised local implementation on 2026-12-10, but directed
work to stop until resumed.
**Post-design gate**: the approved model, contract and verification preserve
the above principles; mobile feasibility, editorial approval and actual
runtime evidence remain gates, not silently accepted limitations.

## Project Structure

### Documentation

- [spec.md](spec.md): requirements and owner clarifications.
- [research.md](research.md): reference cascade, alternatives and constraints.
- [data-model.md](data-model.md): authoritative authoring/validation contract.
- [contracts/exhibit.md](contracts/exhibit.md): observable UI contract.
- [tasks.md](tasks.md): dependency-ordered approved implementation.
- [quickstart.md](quickstart.md): preflight and verification.

### Proposed source and tests

```text
src/content/diagram-exhibits.ts             # three source definitions
src/components/ui/diagram-exhibit.tsx      # reusable exhibit and drawing
src/components/ui/home-page-header.tsx     # integrate without replacing copy
test/components/ui/diagram-exhibit.test.tsx
playwright/diagram-exhibit.pw.ts
```

Keep related type/validation helpers adjacent if their extraction clarifies
the actual implementation. `src/content/catalog.ts` owns case-study paths;
`src/routes/index.tsx` already renders the header. Verify Qwik test-render
activation when implementing the two-instance check. Do not introduce a
publicly accessible fixture route.

## Design and sequencing

1. Verify source hashes, ownership, approval and baseline before editing.
   Record a representative homepage snapshot and existing test outcomes.
   Resolve any conflict with the current 001/002 candidate rather than
   assuming its recorded task status represents final acceptance.
2. Implement the bounded authoring contract from [data-model.md](data-model.md):
   a single ordered list of primitive paints and explicit point-based
   connections, independently styled at each paint operation. Generate
   marker/title/panel IDs per component instance with Qwik `useId()` and
   stable indexes; verify valid document references after SSR/resumption.
   Validate before rendering; throw explicit diagram/field errors and never
   render invalid artwork. Test diagnostics through validation and Qwik
   server rendering; test valid content in the built runtime. No arbitrary
   SVG/HTML insertion or invalid-data fallback.
3. Transcribe the three 500 × 336 definitions from the hash-matched reference,
   including every paint item in its original order, text baseline, marker
   geometry, lines and gaps. The routing table in [data-model.md](data-model.md)
   provides a separate check. Apply the final CSS cascade in
   [research.md](research.md), including background layers and alpha. Keep
   content claims as proposed pending editorial approval; use catalogue route
   values and omit unavailable or unapproved links.
4. Render all items initially, with no inert tab controls. Enhance to tabs
   only after client code is active, maintaining any existing focused panel.
   Implement the interaction contract in [contracts/exhibit.md](contracts/exhibit.md).
   Verify actual Qwik visibility-task timing, SSR output, scripting disabled,
   delayed/failed enhancement and focus in the production browser.
   Verify independent instances with the real Qwik test render described below.
   Do not assume framework behaviour from source inspection alone.
5. Explore proportional artwork in a locally inspectable region on narrow
   screens. Check native-size inspection and label legibility using pointer,
   touch and keyboard. Record results; if complicated or unusable, pause and
   obtain the owner's decision before adopting specific mobile views.
6. Deliver the small risk-focused checks in [quickstart.md](quickstart.md),
   compare each example against independent reference data and actual browser
   rendering, obtain separate review, and run the canonical full CI only
   after confirming its output cleanup and isolation. Public copy and
   disclosure are approval gates before publication, despite approval of
   the plan and local implementation.

## Verification design

Use independent expected values, not the production definitions as their own
oracle. Prefer semantic browser locators and avoid broad snapshots, brittle
styling assertions and tests of trivial accessors.

| Risk               | Evidence                                                                                                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data contract      | Focused unit/render cases for a separately authored set, explicit bends, paint order, default versus zero, alpha compositing, independent text/fill and invalid input; compile/type checks where appropriate.                                |
| Reference fidelity | Compare all three diagrams' actual positions, colours, marker geometry, annotation text and final computed exhibit styles against the hash-verified independent source; capture representative browser screenshots.                          |
| User interaction   | Production-browser checks for SSR, no-JS all-content, delayed enhancement, initial and keyboard selection, panel association, focus, pointer and touch; Qwik test-render checks for interactive isolation and IDs across multiple instances. |
| Boundaries         | Empty/single/many, long labels, invalid values/references/IDs, optional link, actual case-study destinations and unchanged homepage paths.                                                                                                   |
| Inclusive display  | Widths, local overflow, reduced motion, colour/focus contrast, actual pointer targets and a named assistive-technology check; record the mobile decision gate.                                                                               |

Render two full exhibit instances with Qwik `createDOM` in
`test/components/ui/diagram-exhibit.test.tsx`; use `userEvent` on each to
assert independent selection and distinct IDs/references in one document.
Exercise the actual enhanced component, not a stand-in. The production-browser
suite exercises the real homepage instance, SSR and resumability separately.
If the test platform cannot activate the actual enhanced component, record a
blocker and seek an isolated fixture design; do not expose a production route
or claim an ID-only assertion proves interactive isolation.

## Requirement coverage

| Requirements  | Planned coverage                                         |
| ------------- | -------------------------------------------------------- |
| FR-001–FR-006 | T004–T009, T014–T015                                     |
| FR-007–FR-009 | T010–T013, T015                                          |
| FR-010–FR-012 | T001–T003, T008–T009, T015–T017                          |
| SC-000–SC-006 | T006, T009, T012–T017 and [quickstart.md](quickstart.md) |

## Authority and automation

The approved 001 visual-only feature excluded an exhibit; this separate
feature does not rewrite it. The owner approved the specification, plan and
tasks and authorised local implementation on 2026-12-10, then directed work
to stop. Resume only on the owner's instruction. No commit, push, merge,
publication, infrastructure change or release is authorised.

Spec Kit's `setup-plan.sh` and `setup-tasks.sh` evaluate generated shell text;
they were not run. Feature selection was verified directly and templates
resolved with `resolve-template.sh`; the planning files are authored manually.
No hook configuration exists at the planning baseline.
