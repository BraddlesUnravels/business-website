# Tasks: Cobalt Slate Gold visual theme

**Input**: [spec.md](spec.md), [plan.md](plan.md), [quickstart.md](quickstart.md)

**Status**: Owner-approved 7 December 2026. The owner separately authorised
local implementation, beginning with Phase 1. Phases 1–4 are complete for
continued implementation; Phase 5 is in progress. The owner reported the
Linux test passed; independent exact-candidate Linux evidence, separate feature
review and full validation remain pending. No task authorises push, merge,
publication or release.

Tasks are grouped by user story and use `[P]` only where file ownership and
prerequisites permit parallel work. Tests and verification are required by the
specification and constitution. A blocked check stays unchecked.

## Phase 1: Setup

- [x] T001 Record implementation approval, ratified constitution, `specs/002-cobalt-slate-theme/spec.md`, `specs/002-cobalt-slate-theme/plan.md`, task consistency, branch, remote, HEAD and worktree; inventory and preserve ignored outputs as required in `specs/002-cobalt-slate-theme/quickstart.md`. Stop if authority or safe isolation is absent.
- [x] T002 Obtain the Git-ignored reference ZIP for the implementer and reviewer and verify archive and mockup hashes; review `DESIGN-SYSTEM.md`, `contracts/palette.json` and `implementation/theme.css` per `specs/002-cobalt-slate-theme/plan.md`. Record the checks; stop affected visual work if unavailable.
- [x] T003 Record current routes, copy, metadata, sampled computed text styling, project order, media, navigation, interaction and screenshot baselines using `specs/002-cobalt-slate-theme/quickstart.md`, including the actual `/projects/about-approach` response, open/focused menu behaviour across 639/640px and demo button text and disabled state during a held local test request.
- [x] T004 Record baseline outcomes for the pinned Bun and browser checks in `specs/002-cobalt-slate-theme/quickstart.md`; distinguish missing prerequisites and historical reports from reproducible failures.

## Phase 2: Foundational

- [x] T005 Map final reference colours and component states into existing `src/theme/theme.css`, `src/theme/base.css` and `src/theme/utilities.css`; trace shared consumers and preserve semantic success/error states and existing fonts.
- [x] T006 Replace the directional effect with the approved single document-relative radial background, coordinating `src/components/layout/background.tsx`, `src/routes/layout.tsx` and `src/components/ui/container.tsx` without changing cache handlers or analytics.
- [x] T007 Verify shared background at the top, middle and end of a long page, including root paint, document coverage and stacking behind content; check token contrast and focus using `specs/002-cobalt-slate-theme/quickstart.md`.

## Phase 3: User Story 1 - Recognise a cohesive website (P1)

**Goal**: Theme the shared shell and existing homepage without changing its
content or interactions. **Independent test**: Desktop/mobile homepage
comparison plus navigation and scrolling checks.

- [x] T008 [P] [US1] Restyle `src/components/layout/site-header.tsx`, `src/components/layout/desktop-nav-menu.tsx` and `src/components/layout/mobile-nav-menu.tsx` mobile-first; use mobile navigation below 961 CSS pixels and desktop navigation from 961, retaining destinations, menu state and focus behaviour.
- [x] T009 [US1] Restyle `src/components/layout/site-footer.tsx`, `src/components/ui/home-page-header.tsx` and `src/routes/index.tsx` using existing wording, text styling, carousel and section order.
- [x] T010 [US1] Restyle `src/components/ui/view-projects-button.tsx` and `src/components/ui/back-to-top-button.tsx`; preserve visibility, inertness, links and scroll behaviour.
- [x] T011 [US1] Restyle `src/components/ui/technology-carousel.tsx` and the list/card files in `src/components/ui/project-display/`, excluding `stat-card.tsx`; preserve catalogue, selection, evidence, project order, media and existing font styling.
- [x] T012 [US1] Extend focused browser checks in `playwright/home.pw.ts`, `playwright/projects.pw.ts` and `playwright/technology-carousel.pw.ts` for changed shell/navigation, scrolling and carousel behaviour, including touch and keyboard menu actions, outside/Escape dismissal and open/focused menu resizing across 960/961px in both directions, without weakening existing assertions.
- [x] T013 [US1] Compare homepage and shell screenshots and keyboard paths with the baseline and reference using `specs/002-cobalt-slate-theme/quickstart.md`; verify pointer hover, focus and active states, including no card hover lift or glow.

## Phase 4: User Story 2 - Explore existing work (P1)

**Goal**: Theme the shared detail, About and not-found presentation while
retaining project and media contracts. **Independent test**: Open each route
and exercise representative links, media and the test-only demo action.

- [x] T014 [P] [US2] Restyle `src/components/ui/project-page/` and `src/components/ui/project-display/stat-card.tsx`, preserving optional data, headings, metrics visibility, media, related links and existing font styling.
- [x] T015 [US2] Restyle presentation-only portions of `src/routes/projects/[slug]/index.tsx` and `src/routes/about/approach/index.tsx` as necessary; preserve loaders, actions, status codes, metadata and demo access boundaries.
- [x] T016 [US2] Inspect and, only if needed, restyle visual chrome mobile-first in `src/components/ui/app-modal/`, `src/components/ui/image-wrapper.tsx`, `src/components/ui/image-list.tsx` and `src/components/ui/media-player.tsx`; preserve media, focus, errors and playback, including intentional actual-size image scrolling.
- [x] T017 [US2] Extend `playwright/projects.pw.ts`, `playwright/media.pw.ts` and `test/components/ui/project-page/` for touch/keyboard viewer controls and scrolling and controlled image loading/disabled/error/retry; preserve and test a demo pending/disabled state only if observed in T003, without changing submission behaviour. Retain the fake 302 check and add isolated `playwright/theme-demo-unconfigured.case.ts` and `playwright/theme-demo-unconfigured.config.ts` for 503/dialog per `specs/002-cobalt-slate-theme/quickstart.md`. Verify dedicated/default test selection and lint/typecheck inclusion; block acceptance if a required state cannot be verified.
- [x] T018 [US2] Smoke-check every route and compare content, order, links, metadata and actual media with the baseline using `specs/002-cobalt-slate-theme/quickstart.md`.

## Phase 5: User Story 3 - Navigate accessibly (P1)

**Goal**: Preserve accessible interaction and reflow across in-scope pages.
**Independent test**: Keyboard, contrast, pointer-target and reduced-motion
checks.

2026-12-08 partial verification: the focused home, project, media, carousel
and viewer browser suites passed (50 tests), as did the responsive and
keyboard regression cases in `playwright/theme-layout.pw.ts` (5 tests).
Screenshots were captured for three representative routes at the specified
widths. The owner removed the 200% zoom requirement on 8 December 2026 and
waived further isolation-specific testing on 9 December 2026.

2026-12-09 partial accessibility evidence: sampled contrast pairs and ratios
were hero `#f4f4f5` on `#242d4b` 12.30:1; project body `#bec6d5` on `#242d4b`
7.88:1; muted label `#c2b077` on `#171d28` 7.86:1; accent link `#78cfff` on
`#171d28` 9.79:1; selected-work link `#a0adc2` on `#242d4b` 5.96:1; desktop
navigation `#c0c9d8` on composited header `#0e121f` 11.19:1; and logo focus
outline `#efd778` on `#242d4b` 9.45:1. These samples passed their applicable
3:1 or 4.5:1 thresholds, but are not a complete contrast assessment.

Initial pointer measurements found undersized sticky-header targets
overlapping project-card target boxes at the page bottom; this also occurred
in the baseline. Header targets were enlarged to at least 24 by 24 CSS pixels,
and 34 focused browser tests passed. A named assistive-technology check was
NOT RUN because an approved native computer-use tool was unavailable; the
owner accepted this limitation on 9 December 2026. A full WCAG audit is
deferred until after future content changes, which are not yet scoped.

The separate review of snapshot `4ed6ab595f13f7bd9df677e0e06441d4591c408d`
found no source defects. The subsequent header target-size fix was reviewed
directly and passed full CI on snapshot
`a31cdb18fdaff0838617d9185d8cd2b0cae0cc87` (161 unit and 66 browser tests).
The owner accepted the absence of an additional independent review of that
fix on 9 December 2026. These snapshot commits exist only in the isolated
review checkout, not on the feature branch.

- [ ] T019 [US3] Verify touch and keyboard traversal, visible focus, menu dismissal, modal focus, project/related links and floating project/back-to-top action visibility, activation and overlap using `specs/002-cobalt-slate-theme/quickstart.md`; include open/focused menu resize in both directions and escalate a necessary material interaction change.
- [ ] T020 [US3] Capture and inspect responsive layouts at the widths in `specs/002-cobalt-slate-theme/plan.md`, including navigation at 959/960/961px, metric visibility at 1023/1024px, image viewer with long caption at 320 and 375/390px and reduced-motion carousel labels against baseline. Apply in-scope CSS reflow and the owner-approved keyboard-scrollable overflow caption; escalate any further necessary material behaviour change.
- [ ] T021 [US3] Record applicable WCAG 2.2 AA text/focus contrast pairs and ratios and pointer target dimensions, spacing or exceptions per `specs/002-cobalt-slate-theme/quickstart.md`; fix only in-scope visual regressions in `src/theme/` and affected `src/components/`, and report conflicts needing separate authority.
- [ ] T022 [US3] Add focused regression cases for newly changed interaction or layout behaviour in relevant `playwright/` suites; recheck original user paths and any confirmed reduced-motion carousel accessibility issue without silently changing behaviour.

## Phase 6: Verification and handoff

- [ ] T023 Run the quality gates in `specs/002-cobalt-slate-theme/quickstart.md` and record PASS, FAIL or NOT RUN, including baseline versus new failures.
- [ ] T024 Review the diff for preserved `src/content/`, `src/media/`, fonts, routes, demo access, dependency manifests, analytics and release files; compare sampled computed text properties and metadata to T003 and investigate unexpected changes.
- [ ] T025 Obtain a separate review against `specs/002-cobalt-slate-theme/spec.md`, resolve in-scope findings and rerun affected checks; record unresolved blockers.
- [ ] T026 Deliver screenshots, changed paths, baseline and final outcomes, sampled text/metadata comparisons, documented visual differences and SC-to-evidence mapping against `specs/002-cobalt-slate-theme/spec.md`; stop for owner acceptance without release.

## Dependencies and execution order

- Setup T001-T004 precedes foundation T005-T007. The reference and baseline
  gates must not be bypassed.
- US1 and US2 depend on foundation; their source changes can proceed in
  parallel only with disjoint file ownership. US3 follows affected interaction
  work in both stories. Cross-cutting verification follows all stories.
- T008 and T014 can be parallel after foundation if their other dependent work
  has disjoint ownership. T012 and T017 both touch `playwright/projects.pw.ts`
  and must be coordinated, not parallel-edited. Do not parallel-edit shared
  theme, route or browser-test files.
- The shell/homepage is the suggested first demonstrable increment. The full
  feature requires every story and required check; no partial deployment is
  implied.
