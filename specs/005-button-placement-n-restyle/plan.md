# Implementation Plan: Button placement and restyle

**Branch**: `feat/004-button-centralization-and-restyle` | **Date**:
2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Clarified feature specification in this directory.

**Status**: Architect-reviewed; plan approval remains outstanding. The owner
approved the complete implementation scope on 2026-12-13. This assistant is
not the implementer. Owner approval of this plan and actionable tasks remain
prerequisites for any implementer.

**Implementation review context**: The owner subsequently requested full
implementation and the changes recorded under “Subsequent owner requests” in
the specification. Those requests include a dedicated text-button file and
icon support for the existing button components. The demo-submit component is
retained for that latter request even though its current form has one caller.
The current review compares the uncommitted candidate against `5d8c703` on
`feat/004-button-centralization-and-restyle`; the earlier baseline below is
the historical planning baseline. The 1024px floating-action boundary follows
the existing mobile back-to-top breakpoint; the owner did not specify a
numerical cutoff.

## Summary

Create a dedicated component file for each button type reused across the
site, with each component owning that type's presentation and the correct
native root. Existing callers retain interaction state and behavior. Use the
current Cobalt Slate Gold palette and owner-approved action hierarchy. Do not
create a generic multi-variant button component. Modal buttons and diagram
tabs are explicit exclusions.

## Technical Context

- **Language and versions**: Strict TypeScript 6; Qwik and Qwik City 1.20.4;
  Tailwind CSS 4.3.5; Bun 1.4.5 pinned in `package.json`.
- **Dependencies**: Existing Qwik components, Tailwind utilities and local
  `twMerge` helper. No new dependency is proposed.
- **Storage**: None. This is presentation-only; existing interaction state
  remains with its current control.
- **Testing**: Vitest for focused unit/render coverage; Playwright against the
  production build for keyboard, focus, layout, SSR and navigation behaviour.
  Use the existing scripts documented in [quickstart.md](quickstart.md).
- **Target platform**: Existing server-rendered, resumable Qwik City website,
  including its scripting-disabled fallbacks.
- **Project type**: Web application.
- **Performance goals**: Preserve current server rendering, loading and
  resumability. No new numerical budget is introduced.
- **Constraints**: Use one component file per reused button type, not one
  generic component or one file per occurrence. Preserve in-scope control
  semantics, destinations, labels, state, event order, focus, geometry and
  current placement. Do not modify modal buttons or diagram tabs. Reuse the
  current palette. Do not alter routes, cache policy, metadata, access
  controls or public copy.
- **Scale and scope**: The live baseline review counted 15 native button JSX
  occurrences (including diagram tabs) and two modal close occurrences,
  plus action-styled links. The modal buttons and diagram tabs are now
  excluded. These are source occurrences, not rendered-instance totals;
  rebuild the complete in-scope caller inventory before implementation.
- **Baseline**: `cb8d6a944ad827a9f6058c32617138a8ada62852` on
  `feat/004-button-centralization-and-restyle`. The worktree contains the
  existing unrelated `.github/workflows/release.yml` edit and feature
  documentation. Preserve both.

## Constitution Check

The constitution is owner-ratified at version 1.1.0. This check is a proposed
design assessment, not implementation or acceptance evidence.

| Principle                             | Disposition                                                                                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Commercial purpose                 | Restyles existing enquiry and work-exploration actions; adds no offer, destination or commitment.                                                                                                            |
| II. Evidential integrity              | Preserves approved copy and claims; the B/L mark changes no project evidence or public claim.                                                                                                                |
| III. Specification-driven development | The owner approved the entire spec and complete implementation scope on 2026-12-13. This assistant is not the implementer; final plan approval and actionable tasks remain prerequisites for implementation. |
| IV. Simplicity and maintainability    | One component file per reused button type; no generic multi-variant component, file per occurrence or dependency.                                                                                            |
| V. Architecture and contracts         | Preserve Qwik/Qwik City, strict TypeScript, semantic roots, state ownership and existing route/form contracts; exclude modal buttons and diagram tabs.                                                       |
| VI. UX, accessibility and performance | Retain keyboard/focus behavior, responsive reflow, reduced motion, current target sizes and SSR; verify changed controls in a browser.                                                                       |
| VII. Security and isolation           | Preserve the separate business repository and protected demo boundary. No release, workflow, infrastructure or employment-portfolio change.                                                                  |
| VIII. Verification and delivery       | Verify each control family against the approved spec and 003/004 contracts; report actual results before any future acceptance.                                                                              |

**Pre-research gate**: Pass. The feature has no unresolved requirements or
proposed constitutional exceptions.

**Post-design gate**: The revised architect review found no material blocker.
The owner approved the full specification and complete implementation scope
on 2026-12-13. This assistant will not implement the feature. Owner approval
of this plan and an actionable task artifact remain required before another
implementer begins. Gallery, mobile-menu and server-form contracts remain
acceptance gates.

## Project Structure

### Documentation

```text
specs/005-button-placement-n-restyle/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── checklists/requirements.md
```

No separate API or UI contract is introduced: the specification owns the new
visual requirements, while the existing 003 diagram and 004 gallery contracts
remain authoritative for their interactions.

### Application and verification areas

Candidate structure only; create a component file only after the live
inventory confirms repeated use and compatible semantic/prop/event contracts.

```text
src/components/ui/button/
├── primary-action-link.tsx       # candidate: consultation/phone links
└── supporting-action-link.tsx    # candidate: repeated supporting links

src/components/layout/            # header and navigation callers
src/components/ui/                # homepage, media, gallery, project and utilities
src/routes/projects/[slug]/index.tsx
test/components/ui/
playwright/
```

Each distinct reused in-scope button type has its own component file in the
button directory. These filenames are candidates, not an instruction to group
controls by visual-role label or similar classes alone. The live inventory
must establish actual reuse and compatible semantic roots, props and event
contracts. Each component has a fixed semantic root; link and command versions
are separate components, never variants of a generic root. One-off controls
remain with their current owner. Modal buttons and diagram tabs are not
migration targets.

## Design and sequencing

```mermaid
flowchart LR
  caller["Site call sites"] --> component["Dedicated component file<br/>per reused button type"]
  component   --> presentation["Owns that type's markup and presentation"]
  presentation --> palette["Existing theme palette"]
  caller --> behavior["Caller retains action/state; native semantic root remains correct"]
  excluded["Modal buttons and diagram tabs"] --> untouched["Explicitly untouched"]
```

1. **Preflight and inventory.** Reconfirm branch, base, worktree and the
   clarified specification. Record existing control occurrences, semantic
   element, visual role, owning state/handler, current target geometry and
   planned exclusions. Capture representative baseline screenshots and
   focused test results. Treat the rough-outline inventory as a lead, not as
   the live source of truth.
2. **Component boundaries.** Use the live inventory to identify distinct
   in-scope button types genuinely reused across the site. Group callers only
   when their semantic roots, props and event contracts are compatible, not
   merely because their classes or visual roles look similar. Create one
   dedicated component file per verified type, with a fixed native root and
   explicit typed props; never combine unrelated types into a generic
   component. Keep modal buttons and diagram tabs outside the migration.
3. **Primary actions and header mark.** Implement a reusable primary
   consultation/phone link component and supporting action link component
   only if the live inventory confirms compatible repeated types. Update the
   existing header home link in its current owner to render the `B/L` mark; do
   not extract a one-off control. Keep positions, copy, destinations and
   link semantics unchanged.
4. **Remaining in-scope controls.** Migrate other genuinely reused types
   into their own components; leave one-off controls in their current owner.
   Preserve handlers, signals, `aria-*`, IDs, data attributes,
   synchronous/lazy event order, mobile-menu state/focus behavior, `Form`
   submission, gallery behavior and no-script markup. Do not modify modal
   buttons or diagram tabs.
5. **Coverage and regression verification.** Reconcile every inventoried
   occurrence and documented exclusion. Verify each reused type is rendered
   through its dedicated file, plus representative normal, hover, focus,
   selected/pressed, disabled, pending and error states; responsive widths;
   keyboard and no-script behavior; gallery targets/lifecycle; test-only
   demo submission; and absence of changes to modal buttons and diagram tabs.
6. **Integrated handoff.** Run focused checks, inspect the complete diff,
   obtain a separate review, then run `bun run ci` on the integrated
   candidate only after confirming its output cleanup and isolation. No
   production release is part of this feature.

## Complexity Tracking

No constitutional exception or new architectural layer is proposed.

## Workflow note

`setup-plan.sh --json` was not executed because it evaluates generated path
assignments. The active plan template was resolved with the template resolver
and populated manually; no branch or application code was changed.
