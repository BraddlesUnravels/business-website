# Implementation Plan: Cobalt Slate Gold visual theme

**Branch**: `feat/style-tweak-test` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Status**: Owner-approved 7 December 2026; the owner separately authorised
local implementation on 7 December 2026, beginning with Phase 1. Push, merge,
publication and deployment remain unauthorised.

## Summary

Adapt the approved visual direction to the existing site rather than importing
the prototype. Use the existing Qwik components and theme layers, preserve
current fonts and all content and behaviour, and apply the radial background
approved by the owner. The visual-only proposal covers the shared shell,
current homepage, project detail template, About and project-not-found pages.

## Technical Context

- **Stack**: Qwik/Qwik City 1.20.4, TypeScript, Tailwind CSS 4 and Bun 1.4.5
  as pinned in `package.json`; SSR and resumability remain unchanged.
- **Storage**: Existing checked-in content and media; no new model or service.
- **Testing**: Vitest and Playwright; Playwright builds a production server
  with test-only demo configuration in `playwright.config.ts`.
- **Baseline**: `e4d95d3fec2f93574ba0e4833db2b552bc83ead2`; confirm current
  HEAD, branch, remote and worktree again before any authorised edits.
- **Reference**: `specs/002-cobalt-slate-theme/references/cobalt-slate-gold-integration-design.zip`
  is the owner-selected checkout-local copy. All ZIP files are Git-ignored, so
  it is not distributed with a normal checkout. Archive SHA-256:
  `1cd70436c21fbdfc43fc42795a6d007c5b529715fa17e536f21bff0b68f19062`.
  Within `cobalt-slate-design/`, `reference/approved-mockup.html` SHA-256:
  `708d069185c01c477da41f78e4618d7f16179ec9fcdbb071b8f7179b1aff2f2d`.
  Before implementation or visual acceptance, obtain a copy for each
  implementer and reviewer, verify both hashes and record the result. Its
  `DESIGN-SYSTEM.md`, `contracts/palette.json` and `implementation/theme.css`
  describe visual values, except fonts and the exhibit.
- **Approved background**:
  `radial-gradient(ellipse at 92% 0%, #242d4b 0, transparent 700px), #0c101b`.
- **Fonts**: Preserve existing Fira Sans/font setup, family, weights and text
  styling, including size, line-height, tracking and casing; do not require
  typography matching to the reference.
- **Performance**: Preserve SSR and efficient existing loading; no unmeasured
  score or new budget is asserted.

## Constitution Check

| Principle                  | Proposed disposition and evidence                                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I Commercial purpose       | Theme only; no new offering, contact or public identity. Existing employment-oriented copy remains pending separate editorial work.                                                        |
| II Evidence                | Preserve existing content and media; do not import mockup claims or exhibit diagrams.                                                                                                      |
| III Specification          | The owner approved this spec, plan and task list and separately authorised local implementation on 7 December 2026. Resolve consequential inconsistencies before executing affected tasks. |
| IV Simplicity              | Adapt existing components and styles; no duplicate site, stylesheet framework or dependency.                                                                                               |
| V Contracts                | Preserve content owners, routes, Qwik loading, demo gate and state. No new data model.                                                                                                     |
| VI UX                      | Verify responsive, keyboard, contrast, reduced motion, actual links and media; document reference deviations.                                                                              |
| VII Security and isolation | Recheck repository and concurrent changes; no employer-site work, credentials, infrastructure or release.                                                                                  |
| VIII Verification          | Baseline and final evidence, all required checks and a separate review precede owner acceptance.                                                                                           |

No exception is proposed. This is a design check, not evidence that the
implementation or acceptance has passed.

## Project Structure

### Documentation

`specs/002-cobalt-slate-theme/` contains the specification, plan, task list,
quality checklist and [quickstart](quickstart.md). Feature 001 is retired;
its original artifacts remain untouched.

### Existing application

- `src/theme/`, `src/global.css` and `src/components/ui/typography.tsx`: map
  reference colours and component styling into existing layers. Trace token
  consumers; retain semantic success/error colours and current fonts.
- `src/routes/layout.tsx`, `src/components/layout/` and
  `src/components/ui/container.tsx`: one background owner, shared shell,
  header/footer and coordinated responsive navigation. Do not alter cache or
  analytics logic.
- `src/routes/index.tsx`, `src/components/ui/home-page-header.tsx`,
  `view-projects-button.tsx`, `technology-carousel.tsx` and
  `src/components/ui/project-display/`: retain the existing homepage,
  carousel, cards and actions while restyling their presentation.
- `src/components/ui/project-page/`, `src/routes/projects/[slug]/index.tsx`
  and `src/routes/about/approach/index.tsx`: adapt the shared page and existing
  not-found/demo presentation without changing loaders, actions or data.
- `src/content/`, `src/media/`, `src/config/` and `src/lib/seo.ts` are
  preservation boundaries, not content-migration targets. Existing media
  viewer controls may receive scoped visual styling without changing behaviour,
  except for the owner-approved keyboard-scrollable overflow caption needed
  to keep the image usable in constrained space.
- `test/` and `playwright/`: retain existing assertions; add focused coverage
  only for changed behaviour and use actual route/media baselines.

## Design and sequencing

1. Confirm authorisation, hash-matching reference availability and baseline:
   routes, actual text, project flags/order, media, focus, screenshots and
   quality gates. Treat historical archive failures as unverified, not defects.
2. Map final reference tokens to the existing theme; do not load both supplied
   CSS files as competing themes or copy generic global selectors wholesale.
   Apply the radial background so it scrolls with the document as in the
   reference, without obscuring it or stacking page glows. Compare its
   appearance at the top, middle and end of a long page; verify it covers the
   document, remains visible behind content and controls and is not obscured
   by the root paint. The current fixed backdrop is not itself a requirement.
3. Implement changed layouts mobile-first: base styles must work at 320 CSS
   pixels, with progressive enhancements for wider screens. Use existing
   Tailwind/CSS patterns rather than copying the reference's desktop-first
   cascade; allow natural wrapping and preserve DOM, reading and keyboard
   order. Keep current text styling. If reflow requires changing it, record
   the conflict and seek owner approval rather than silently shrinking text.
4. Restyle shell and homepage, then the shared detail/About and not-found
   presentation. Preserve the existing carousel and fixed action logic.
   Coordinate desktop/mobile navigation around the boundary defined below.
5. Compare real pages to corresponding reference regions with existing fonts
   and content. Run [quickstart.md](quickstart.md), review separately and
   report any difference or blocked evidence before owner acceptance.

The initial viewport set is 320, 375 or 390, 768, 850, 959, 960, 961,
1023, 1024, 1100, 1280 and 1440 CSS pixels. Mobile navigation is usable below
961 CSS pixels, and desktop navigation is usable at and above 961. Preserve
existing metric visibility: hidden at 1023 and visible at 1024 where metrics
exist. Proposed 1320px maximum shell and 56/36/18px gutters guide layout;
content-driven deviations are recorded, not solved by hiding content.
Before changes, record open-menu and focus behaviour while resizing across
the current 639/640px navigation boundary. After changes, repeat across the
proposed 960/961px boundary in both directions. Preserve the accessible
baseline where possible; if accessibility requires a material interaction
change, stop for owner approval instead of inventing new menu behaviour.

The existing Playwright server supplies a valid test-only demo link. Plan a
separately selected test `playwright/theme-demo-unconfigured.case.ts` and
configuration `playwright/theme-demo-unconfigured.config.ts`, using port 4178
and uniquely allocated output and report directories outside existing evidence.
The dedicated config must set its test directory and match only
`theme-demo-unconfigured.case.ts`; the default `**/*.pw.ts` suite must not
select it. Both files live under `playwright/` and use `.ts`, so the existing
lint and typecheck inclusion patterns cover them; verify this with the actual
tools. The owner waived further isolation-specific testing on 9 December 2026;
the existing dedicated test may still be run when needed. When it is run, the
isolated server must receive no
effective `ACA_DEMO_ACCESS_LINK`, `ACA_DEMO_DOMAIN` or
`ACA_GENERAL_ACCESS_CODE`, including inherited or file-loaded values; prevent
external navigation and requests, and fail closed if isolation cannot be
established. Do not log configuration values. Assert the existing 503 and
visible error dialog, retain the configured fake 302 test and never navigate
to the real demo. The demo form uses `reloadDocument`; Qwik's action
`isRunning` should not be assumed to provide a pending state during native
submission. Observe the actual baseline with a held local test request and
preserve any state observed. Adding a pending state or changing submission
behaviour is outside this visual-only scope and requires owner approval.
Do not start a second build concurrently against shared output; inspect port
and output ownership before starting.

## Requirement coverage

| Specification          | Delivery and verification tasks                  |
| ---------------------- | ------------------------------------------------ |
| FR-001, FR-002, FR-006 | T002, T005-T009, T011, T013-T016, T020-T021      |
| FR-003, FR-004, FR-009 | T001-T003, T005, T008-T018, T024-T025            |
| FR-005, FR-008         | T003-T004, T008-T010, T012, T015-T019, T022-T023 |
| FR-007                 | T007, T012-T013, T019-T022                       |
| FR-010                 | T003-T004, T013, T018, T020, T023-T026           |

These are coverage links, not completed tasks. All success criteria require the
relevant baseline, integrated verification and owner review.

| Success criterion | Required evidence tasks                      |
| ----------------- | -------------------------------------------- |
| SC-001            | T003-T004, T012, T017-T018, T023-T026        |
| SC-002            | T003, T013, T020, T023-T026                  |
| SC-003            | T003, T007, T012, T017, T019-T023, T025-T026 |
| SC-004            | T002-T003, T006-T007, T013, T020, T025-T026  |
| SC-005            | T003, T018, T023-T026                        |

## Authority and automation

The owner retired 001 after resetting to the pre-homepage baseline. This
feature does not reinstate that work or alter its historical artifacts.
The owner approved the visual reference and radial replacement, and approved
the specification, plan and tasks on 7 December 2026. The owner subsequently
authorised local implementation, beginning with Phase 1, on 7 December 2026.
This does not authorise push, merge, publication or deployment.

Spec Kit's `setup-plan.sh` and `setup-tasks.sh` use dynamic `eval` of generated
shell text and were not executed. The documents were authored manually using
the existing resolved templates, as requested; no Spec Kit internal script
was modified. The checkout-local ignored `.specify/feature.json` is updated
to select this feature. This does not claim that Spec Kit automation ran.
