# Implementation Plan: Stacked media gallery

**Branch**: `feat/004-stacked-media-gallery` | **Date**: 2026-12-10 |
**Spec**: [spec.md](spec.md)

**Status**: Owner-approved on 2026-12-12. Local implementation is authorised;
commit, push, merge, publication and release remain separate owner decisions.
The plan is based on the approved specification and specialist and independent
review records.

## Summary

Add one reusable, opt-in gallery that presents a section's related
screenshots and recordings as an overlapping stack. One item is in front, and
up to one neighbour shows on each side. Only the item in front may own a
video player. Layout is pure geometry derived from declared dimensions and
resolved by CSS container queries, so server and client output match and
nothing is measured. The gallery owns a small video player; `MediaPlayer`
and every existing page stay unchanged unless they opt in. The first opt-in
is the lease-balance "The result" section (existing screenshot and existing
recording). Verification combines Vitest for logic and rendering, Playwright
on the production build, an isolated fixture server for scenarios no real
page has, WebKit runs, and a recorded manual Safari/iOS and screen-reader
pass.

## Technical Context

- **Language and dependencies**: strict TypeScript 6, Qwik/Qwik City 1.20.4,
  `@qwik-ui/headless` (existing `ImageViewer`), Tailwind CSS 4, Bun 1.4.5 as
  pinned. No new runtime dependency (FR-036).
- **Storage**: checked-in typed content (`src/content/`); no database.
- **Testing**: Vitest 5 with Qwik `createDOM` (node environment); Playwright
  1.65.2 against the production Bun build (port 4177); a gallery fixture
  server (Vite SSR, port 4179, test-only routes). See
  [quickstart.md](quickstart.md).
- **Target**: server-rendered, resumable website; current desktop and mobile
  Chromium, Firefox-class and Safari/iOS browsers; usable without scripting.
- **Performance**: no video bytes for recordings a visitor has not brought
  to the front (SC-003); no gallery-attributable layout shift (SC-005); no
  eager client script (`useVisibleTask$` is not used).
- **Scope**: one component, a content-type extension, one integration, test
  fixtures, a WebKit project and author documentation. Excluded: swipe,
  five-up layout, configuration props, a video modal, caption tracks,
  project-level galleries and any change to `MediaPlayer` or `ImageViewer`.
- **Baseline**: branch `feat/004-stacked-media-gallery` from
  `88e6de750d5a235244f820e5c60a594d436c100d` (`feat/diagram-component`
  HEAD, including 003 work). Only `.project/` and this feature directory
  are untracked. Recheck branch, remotes, worktree and the state of 003
  before implementing.
- **Reference**: owner outline v1.1, copied verbatim to
  [references/stacked-media-gallery-outline-v1.1.md](references/stacked-media-gallery-outline-v1.1.md)
  (SHA-256 `94c03abd…a39530`, recorded in [spec.md](spec.md)).
- **Unknowns**: none blocking. Every open choice is resolved as a recorded
  assumption in [research.md](research.md) and the
  [decision log](../../.project/work-records/004-coordinator-decisions.md).
  The fixture-harness spike (T010) is the only technical uncertainty, and it
  has a defined fallback.

## Constitution Check

Versions 1.0.0 and 1.1.0 are ratified. This is a design check, not
acceptance evidence.

| Principle                  | Proposed disposition                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I Commercial purpose       | Makes existing product evidence easier for prospective clients to compare; no change to offers or calls to action.                                                                                                        |
| II Evidence                | No new claims, copy or assets. The integration reuses existing captions and an already-published recording. Placement awaits owner ratification before publication (A-08). Test clips are not portfolio evidence.         |
| III Specification          | Separate feature 004 with spec, plan, tasks and independent review. Assumptions are recorded because the owner was unavailable; approval is still required before implementation.                                         |
| IV Simplicity              | One component, a pure geometry module and an adapter. No configuration props, five-up layout, swipe or video modal (D06, D07, D10).                                                                                       |
| V Contracts                | [data-model.md](data-model.md) owns the authoring shape and validation; [contracts/gallery-ui.md](contracts/gallery-ui.md) owns observable behaviour. `MediaPlayer` and `ImageViewer` contracts are unchanged (D09, D10). |
| VI UX                      | Server-rendered, no-JS sequential fallback, keyboard/focus/live-region contract, 44px targets, reduced motion, container-relative fit, real Safari/iOS check.                                                             |
| VII Security and isolation | Typed content only; no markup injection; fixture routes cannot reach production (structural separation plus 404 and build-output checks); `release.yml` is not modified (D22).                                            |
| VIII Verification          | Independent expected values, production-build browser tests, a WebKit project, recorded manual evidence and canonical `bun run ci`. Missing evidence is reported, not assumed.                                            |

**Pre-design gate**: pass. No constitutional exception is proposed.
**Post-design gate**: pass, subject to owner approval of the recorded
assumptions (D04, D06, D08, D15, D16, D18) and the evidence gates in
[quickstart.md](quickstart.md).

## Project Structure

### Documentation

- [spec.md](spec.md): requirements, acceptance criteria AC01–AC23 and assumptions.
- [research.md](research.md): verified baseline, decisions and alternatives.
- [data-model.md](data-model.md): authoring shape, validation, geometry and state.
- [contracts/gallery-ui.md](contracts/gallery-ui.md): markup, names, interaction, errors and authoring.
- [quickstart.md](quickstart.md): preflight, focused checks, manual evidence and full CI.
- [tasks.md](tasks.md): dependency-ordered tasks.
- [references/](references/): the owner's outline (verbatim).
- [checklists/requirements.md](checklists/requirements.md): spec quality checklist.

### Proposed source and tests

```text
src/content/types.ts                                   # + ProjectGallery, ProjectGalleryItem, section.gallery
src/components/ui/stacked-media-gallery/
  geometry.ts                                          # pure galleryGeometry, stack threshold/bucket, galleryKeyTarget
  gallery-items.ts                                     # validateGallery + toGalleryItems adapter
  gallery-video.tsx                                    # active-only player (preload, restore, error, retry)
  stacked-media-gallery.tsx                            # component (stage, previews, nav, live region, viewer, no-JS)
src/components/ui/project-page/section.tsx             # render gallery in place of images/videos when present
src/content/projects/lease-balance-calculation.ts      # "The result" gallery (D15)
.github/skills/project-media/SKILL.md                  # opt-in authoring section (D23)

test/components/ui/stacked-media-gallery.test.tsx      # geometry, validation, render, state (createDOM)
test/content/project-galleries.test.ts                 # every project gallery validates
test/fixtures/gallery-routes/                          # fixture routes (not under src/routes)
test/fixtures/gallery-media/                           # synthetic portrait H.264 clip + poster
test/fixtures/gallery-fixtures.vite.config.ts          # Vite SSR dev server, routesDir override, port 4179
playwright/stacked-media-gallery.pw.ts                 # production build: lease page, regressions, no-JS
playwright/stacked-media-gallery.fixtures.pw.ts        # fixture server: 3/5 items, video↔video, errors, two instances, data change
playwright.config.ts                                   # + gallery-fixtures project/webServer, + env-gated webkit project
.github/workflows/ci.yml                               # install chromium webkit; enable WebKit project
```

**Structure decision**: The component directory sits under
`src/components/ui/` beside the existing media components. The geometry and
validation modules stay plain `.ts` so they can be unit tested and run on the
server. `section.tsx` has a single editor (the Frontend Specialist), and
content-type changes come before it. A separate `playwright/*.config.ts`
already exists for an isolated case (`theme-demo-unconfigured`, port 4178).
The fixture server instead joins the main config as a second `webServer`
entry, so `bun run test.e2e` and `bun run ci` exercise it without a new
script. If the spike shows this destabilises the main suite, use a separate
config (fallback in T011).

## Design and sequencing

```mermaid
flowchart LR
  P[Preflight T001-T003] --> F[Foundation T004-T009]
  P --> H[Fixture harness spike T010-T012]
  H --> U1
  F --> U1[US1 stack and navigation]
  U1 --> U2[US2 recording lifecycle]
  U1 --> U3[US3 access, no-JS, widths]
  U2 --> U3
  U2 --> U4[US4 opt-in and lease integration]
  H --> U2
  H --> U3
  U2 --> X[WebKit, CI, docs]
  U3 --> X
  U4 --> X
  X --> V[Integrated verification and handoff]
```

1. **Preflight.** Verify branch, base, approval and untracked work. Record
   baseline `bun run test.unit` and `bun run test.e2e` outcomes and
   screenshots of every case-study page at 375 and 1200px for the AC18
   comparison.
2. **Foundation.** Add the types (D13), then the pure geometry with
   independent unit cases (D04/D05), then validation and the adapter
   (D09/D14), then the content test.
3. **Fixture harness spike** (time-boxed). Create the Vite SSR server with a
   test `routesDir`, one route that renders the real component, the synthetic
   clip, the Playwright project, and the isolation checks (production 404 and
   marker absent from `dist/`). On failure, take the recorded fallback (D16)
   and mark the affected AC evidence as reduced.
4. **US1.** Stage, previews, hidden items, nav, count, caption, live region,
   focus transfer and arrow keys. The SSR markup is final; handlers resume on
   interaction.
5. **US2.** `GalleryVideo`, switching release, position restore with a
   generation guard, preload rule (D08), error and retry, unmount cleanup
   (D19), native fullscreen.
6. **US3.** No-JS sequential fallback, container-relative fit at the five
   widths, reduced motion, target sizes, image viewer focus return.
7. **US4.** `section.tsx` integration, lease "The result" gallery, author
   documentation.
8. **Cross-browser and CI.** A WebKit project scoped to gallery specs,
   enabled by `PLAYWRIGHT_WEBKIT=1` in `ci.yml` only. Install
   `chromium webkit` in `ci.yml`. Linux WebKit skips H.264 playback with a
   stated reason. Record macOS WebKit locally. Leave `release.yml` unchanged
   (D22).
9. **Integrated verification.** Run focused suites, the manual Safari/iOS,
   VoiceOver and Android Chrome pass, the AC18 comparison, independent review,
   and `bun run ci` on the integrated SHA.

### Ownership (for the implementation assignment)

| Area                                                                 | Owner                 | Notes                                                                     |
| -------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------- |
| Types, validation, adapter, content test, lease content              | Frontend Specialist   | Content types first; single editor of `types.ts`                          |
| Geometry, component, `GalleryVideo`, `section.tsx`                   | Frontend Specialist   | Single editor of `section.tsx`                                            |
| SSR markup, no-JS, cleanup task, fixture server and isolation checks | SSR Specialist        | Consumes the component; may not edit it without transfer                  |
| Playwright config, CI workflow                                       | Repository Scaffolder | Edits `playwright.config.ts` and `ci.yml`; leaves `release.yml` untouched |
| Candidate review                                                     | Independent Reviewer  | Per candidate SHA                                                         |

## Verification design

Use expected values written independently of the implementation, such as
hand-computed geometry and literal contract strings, rather than production
constants as their own oracle. Prefer semantic locators. Avoid broad
snapshots.

| Risk                  | Evidence                                                                                                                                                                         | AC                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Geometry and fit      | Unit: thresholds, buckets, `r_min`, visible set. Browser: stage height, uncropped front item, ≥ 44px peek via `elementFromPoint`, no horizontal overflow at 320/375/640/900/1200 | AC01, AC02, AC09, AC10 |
| Single player         | Count of `<video>` ≤ 1 after every step; inactive videos have no `<video>`/`src`                                                                                                 | AC04, AC07, AC08       |
| Lifecycle             | Fixture clip: play past 2s, switch, assert the old element is paused and detached; return and assert ±1s and paused; 10 rapid switches with no `pageerror`                       | AC05–AC07              |
| Network               | Request log: no `.mp4` for never-front items; no `.mp4` on initial load                                                                                                          | AC08, AC19, AC21       |
| SSR/no-JS             | Initial HTML contains all items, reserved height, empty live region; `javaScriptEnabled: false` shows all items sequentially                                                     | AC19, AC21             |
| Accessibility         | Names, `aria-current`, `aria-disabled` focusable ends, focus after preview activation, arrow keys finite and not captured in the player, single announcement                     | AC03, AC11, AC14       |
| Viewer and fullscreen | Viewer opens `fullSrc`, Escape returns focus and keeps state; Chromium `requestFullscreen` on the same element; manual native button                                             | AC16, AC17             |
| Errors and data       | Fixture missing video/poster; content test on invalid data; runtime omission; data change keeps identity or nearest                                                              | AC13, AC15, AC20       |
| Regression            | AC18 baseline comparison; existing `media.pw.ts`, `projects.pw.ts` and `media-player.test.tsx` unchanged and passing; production 404 for fixture paths                           | AC18                   |
| Cross-browser         | Chromium and WebKit for gallery specs; macOS WebKit playback run and manual Safari/iOS recorded                                                                                  | AC04–AC07, AC17        |
| Motion                | `reducedMotion: "reduce"`: no transition; selection works                                                                                                                        | AC12                   |

Evidence that cannot be automated is recorded with browser, OS, version and
outcome in the implementation work record. An AC without evidence is
reported as not passing (SC-008).

## Requirement coverage

The authoritative FR, AC and SC trace is in
[tasks.md § Requirement trace](tasks.md#requirement-trace). In summary:
Foundation (T004–T012) covers the authoring shape, geometry, validation and
isolation. US1 (T013–T019) covers FR-001–FR-013 and FR-023–FR-029. US2
(T020–T027) covers FR-014–FR-022, FR-034 and FR-019. US3 (T028–T032) covers
the no-script and accessibility requirements. US4 (T033–T036) covers
FR-031–FR-035, FR-037 and FR-038. Phase 7 (T037–T043) covers cross-browser
evidence, FR-036 and SC-001–SC-008.

## Complexity tracking

| Addition                       | Why needed                                                                      | Simpler alternative rejected because                                                               |
| ------------------------------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Gallery-owned video player     | Single-player lifecycle, restore and no autoplay                                | Extending `MediaPlayer` risks every project page (AC18)                                            |
| Fixture server on its own port | Browser evidence for 3/5 items, video↔video, errors, two instances              | Vitest DOM has no layout or media pipeline; a production route breaks the 003 precedent and FR-036 |
| WebKit Playwright project      | Outline §8 requires Safari evidence; WebKit differs in focus, `cqi` and seeking | Manual-only evidence is not repeatable                                                             |

## Authority and automation

The owner asked for a complete specification set and was unavailable. All
choices are owner-ratified assumptions. Local implementation is authorised by
the 2026-12-12 approval. Spec Kit `setup-plan.sh` copied the template, and the
plan was then authored manually. No `.specify/extensions.yml` hooks exist. Do
not commit, push, merge, publish or release without separate owner instruction.
