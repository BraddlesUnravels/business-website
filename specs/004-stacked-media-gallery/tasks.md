# Tasks: Stacked media gallery

**Input**: [spec.md](spec.md), [plan.md](plan.md),
[research.md](research.md), [data-model.md](data-model.md),
[UI contract](contracts/gallery-ui.md), [quickstart.md](quickstart.md).

**Status**: Owner-approved on 2026-12-12. Local implementation is authorised.
Commits, integration, publication and release remain separately gated. Do not
mark a task complete without its evidence.

**Implementation evidence:** `.project/work-records/004-coordinator-implementation.md`.
Owner decisions D28/D29 on 2026-12-12 accept the documented hidden video-first
SSR node and the unrun native-device/VoiceOver evidence gaps, conditional on the
implemented accessibility practices recorded in the evidence matrix. T029 is
updated to match that accepted contract. The cancelled-specialist/direct-recovery
workflow and T024/T029 ownership deviation are recorded. Independent review and
full CI approve immutable tree `9af6183d978c229ce098c647e58e7322760c8fc0`
against base `604d0405d0a06c3ebc5315ca25bf1d9b804ea2cc`. No commit is authorised.

Tests are required (outline §8, constitution VIII). Use the smallest durable
set that proves the behaviour, with independent expected values. There is no
coverage target. `[P]` marks only tasks that write disjoint files against an
agreed contract. Paths are repository-relative. The `AC` references point to
the [acceptance criteria](spec.md#acceptance-criteria).

## Phase 1: Setup

- [x] T001 Confirm owner approval of `specs/004-stacked-media-gallery/spec.md`, `plan.md` and this task list, plus separate implementation authority and ratification status of assumptions A-01–A-15. Record branch, remotes, HEAD, worktree and any concurrent edits to `src/content/types.ts`, `src/components/ui/project-page/section.tsx`, `playwright.config.ts` and `.github/workflows/ci.yml` in an assignment work record under `.project/work-records/`. Stop if authority is missing or work conflicts.
- [x] T002 Run the baseline in `specs/004-stacked-media-gallery/quickstart.md` §2 (`bun run test.unit`, `bun run test.e2e`). Record PASS/FAIL/NOT RUN and pre-existing failures. Capture `/projects/*` screenshots at 375×800 and 1200×900, plus the lease "The result" screenshot's rendered image height (SC-001 baseline), outside the repository.
- [x] T003 [P] Generate the synthetic portrait test clip (H.264, about 6s, about 1s keyframes, `+faststart`, no audio, about 390×844) and its poster in `test/fixtures/gallery-media/` with locally installed ffmpeg (no npm dependency). Record the generation command and `ffprobe` output in the work record. The clip is test-only and is not portfolio evidence (D17).

## Phase 2: Foundation (blocks all stories)

- [x] T004 Add the authoring types to `src/content/types.ts`: `ProjectGallery.id` (non-empty, kebab-case, unique per project), `ProjectGallery.title` (non-empty after trimming), `ProjectGallery.deviceLabel` (optional plain text), `ProjectGallery.items` (ordered), `ProjectGalleryItem.kind`, `ProjectGalleryItem.image`, `ProjectGalleryItem.video`, `ProjectGalleryItem.name` (optional display-name fallback) and `ProjectSection.gallery`, exactly as in [data-model.md § Authoring shape](data-model.md#authoring-shape-d13). Existing fields are unchanged.
- [x] T005 [P] Implement the pure `galleryGeometry`, stack-threshold/bucket mapping and `galleryKeyTarget` in `src/components/ui/stacked-media-gallery/geometry.ts`, per [data-model.md § Geometry](data-model.md#geometry). It has no DOM access and no exports beyond what the component uses.
- [x] T006 Add geometry unit cases to `test/components/ui/stacked-media-gallery.test.tsx`, using hand-computed expected values: threshold at exactly 44px peek and the 75% floor, bucket ≥ threshold, `r_min` for mixed galleries, visible set for first/middle/last with 1–5 items, and finite keys with modifiers ignored.
- [x] T007 [P] Implement `validateGallery`, `toGalleryItems` and the count-based presentation choice in `src/components/ui/stacked-media-gallery/gallery-items.ts`, per [data-model.md § Validation](data-model.md#validation-d14) and [§ Normalised item](data-model.md#normalised-item-adapter). Cover the canonical normalized fields `GalleryItem.key`, `GalleryItem.kind`, `GalleryItem.name`, `GalleryItem.src`, `GalleryItem.fullSrc`, `GalleryItem.poster`, `GalleryItem.caption`, `GalleryItem.alt`, `GalleryItem.title`, `GalleryItem.w` and `GalleryItem.h`. The adapter drops `autoPlay`, `loop`, `muted`, `seconds` and the device `label`. It never throws. One item selects the existing single presentation (FR-038, D24).
- [x] T008 Add validation and adapter cases to `test/components/ui/stacked-media-gallery.test.tsx` (after T006): duplicate identity, invalid `ProjectGallery.id`, optional plain-text `ProjectGallery.deviceLabel`, non-positive or non-finite dimensions, missing source/poster/alt/caption, empty title, item-name fallback, problem text naming gallery and item, omission at runtime, no autoplay/loop/muted/seconds/device-label passthrough, and 0/1/≥2 selection.
- [x] T009 Add `test/content/project-galleries.test.ts`. It validates every gallery in `src/content/projects/*` and fails on any problem, a duplicate gallery `ProjectGallery.id` per project, fewer than two authored items, or an item also listed in the same section's `images`/`videos` (FR-032, FR-033).

## Phase 2b: Fixture harness spike (blocks browser evidence for US1–US3)

- [x] T010 Spike (time-box: half a day) the isolated fixture server, per research D16. Create `test/fixtures/gallery-fixtures.vite.config.ts`, a Vite SSR dev server on port 4179 using `qwikCity({ routesDir: "test/fixtures/gallery-routes" })`, and one route under `test/fixtures/gallery-routes/` that renders a marker `gallery-fixture-marker`. Record success or failure. On failure, record the D16 fallback (Vitest DOM for state, lease page for browser, documented evidence gaps per AC) and continue. Never add a route under `src/routes/`.
- [x] T011 Add the `gallery-fixtures` project (testMatch `stacked-media-gallery.fixtures.pw.ts`, baseURL port 4179) and a second `webServer` entry for T010 to `playwright.config.ts`. The existing production `webServer`, `chromium` project and port 4177 stay unchanged. If this destabilises the main suite, move the project to `playwright/gallery-fixtures.config.ts` and record it (plan fallback).
- [x] T012 Add isolation checks to `playwright/stacked-media-gallery.pw.ts`: the production server returns 404 for the fixture paths. Add a build-output check that `gallery-fixture-marker` is absent from `dist/` and `server/` (in `test/content/project-galleries.test.ts`, or as a quickstart step if the build output is unavailable in unit runs). Confirm `package.json` dependencies are unchanged (FR-036).

## Phase 3: User Story 1 — Compare related screens in one place (P1)

**Goal**: An overlapping stack with one item in front, neighbours behind,
direct selection and stable height.

**Independent test**: Fixture galleries with 2, 3 and 5 images; select
each item by preview, indicator and previous/next; the stage height stays
constant and the count, name and caption update (AC01–AC03, AC13).

- [x] T013 [US1] Create `src/components/ui/stacked-media-gallery/stacked-media-gallery.tsx` with server-rendered final markup per [contracts/gallery-ui.md § Structure](contracts/gallery-ui.md#structure-server-rendered): labelled figure, title/device label, stage, active slot, neighbour preview buttons with play indicator for recordings, hidden far items, caption with item name, no empty frames or duplicates (FR-001–FR-005, FR-007, FR-008).
- [x] T014 [US1] Wire geometry in the same component: `@container` wrapper, stage height and `cqi` custom properties, per-card ratios, literal Tailwind threshold classes, 35% initial overlap, neighbours never covering the player-controls area, `object-contain` letterboxing (FR-009–FR-012).
- [x] T015 [US1] Add navigation: Previous/Next with `aria-disabled` ends, one indicator per item with `aria-current`, the `n / N` count, ≥ 44×44px hit areas, and wrapping caption/control rows without page overflow (FR-006, FR-013, FR-023).
- [x] T016 [US1] Add selection handling, the polite live region (empty at SSR, one announcement per visitor selection) and focus transfer to the persistent active slot with `preventScroll` when the activated preview disappears (FR-026, FR-028, FR-029).
- [x] T017 [US1] Add arrow-key handling via `sync$` on the navigation group and previews only, using `galleryKeyTarget`. No wrap. The active slot and player are never bound (FR-024).
- [x] T018 [US1] Add render and state cases to `test/components/ui/stacked-media-gallery.test.tsx` with `createDOM` and `userEvent`: SSR structure and names, `aria-current`, focusable `aria-disabled` ends, empty live region then one announcement, far items unfocusable and hidden, and two instances in one document operating independently.
- [x] T019 [US1] Add fixture routes under `test/fixtures/gallery-routes/` (2/3/5 images, 5 mixed, empty, one image, one recording, two recordings) and the US1 cases in `playwright/stacked-media-gallery.fixtures.pw.ts`. Cover AC01 (centred, order, 90% scale, stage ≤ fitted image), AC02, AC03 and the image parts of AC13 (FR-038).

## Phase 4: User Story 2 — Watch a recording without interference (P1)

**Goal**: One player at a time, explicit play only, position kept per visit,
no unrequested video data, safe on errors and unmount.

**Independent test**: The fixture gallery (image, two recordings) plays,
switches, returns, switches rapidly and navigates away, with network and
element state observed (AC04–AC08, AC15, AC17, AC20, AC23).

- [x] T020 [US2] Create `src/components/ui/stacked-media-gallery/gallery-video.tsx`, the active-only player per [contracts/gallery-ui.md](contracts/gallery-ui.md) "Video in front": native controls, `playsInline`, no autoplay/loop/muted, `preload="none"` when server-rendered first and `"metadata"` after visitor promotion (D08), `aria-label`/`aria-describedby`. Render it from the component's active slot (FR-014, FR-015, FR-018).
- [x] T021 [US2] Implement release-on-switch in the selection handler of `stacked-media-gallery.tsx`. If `readyState ≥ 1`, save the position (end state when ended). Then pause, remove `src`, `load()`, bump `generation`, then select. Never overwrite a saved position with an uninitialised 0 (FR-016, FR-019).
- [x] T022 [US2] Implement restore in `gallery-video.tsx` on `loadedmetadata` and idempotently on `canplay`, behind the generation guard: clamp to the last seekable end or `duration`, use 0 if unseekable, never call `play()` (FR-017).
- [x] T023 [US2] Implement error and fallback states per [contracts/gallery-ui.md § Error states](contracts/gallery-ui.md#error-states): video error status with the "Open the MP4 directly" link and "Try again" remount; neutral same-ratio preview for a failed poster or image; stable stage; navigation enabled (FR-005, FR-021).
- [x] T024 [US2] Implement unmount and data-change safety in `stacked-media-gallery.tsx`: a browser-reached task tracking `playerActivated`, whose cleanup releases the player (D19); on item-list change keep the same identity, else the nearest index, releasing a removed recording and discarding its position (FR-020, FR-034). Record ownership transfer of `stacked-media-gallery.tsx` from Frontend Specialist to SSR Specialist before editing and return it after T029, with both work records updated.
- [x] T025 [US2] Add cases to `test/components/ui/stacked-media-gallery.test.tsx`: at most one `<video>`; inactive recordings render an `<img>` and no `<video>`/`<source>`/video `src`; no `autoplay`/`loop`/`muted` when the manifest sets them; initial `preload="none"`; data change keeps identity or picks the nearest.
- [x] T026 [US2] Add fixture routes (image + two recordings using the T003 clip; missing video; missing poster; toggled data) and cases in `playwright/stacked-media-gallery.fixtures.pw.ts` for AC04, AC05 (old element paused and detached), AC06 (±1s, paused), AC07 (10 rapid switches, ≤ 1 `<video>`, no `pageerror`), AC08 (request log), AC15, AC20 and AC23 (reload starts at 0; storage unchanged).
- [x] T027 [US2] Bind the existing `ImageViewer` to the active image (progressive `<a href=fullSrc>` trigger and "View full size") in `stacked-media-gallery.tsx`. Add browser cases for AC16 (correct `fullSrc`, Escape returns focus, state kept) and AC17 (Chromium `requestFullscreen` on the same element, time kept; client navigation away leaves nothing playing) to `playwright/stacked-media-gallery.fixtures.pw.ts` (FR-022).

## Phase 5: User Story 3 — Any device, input or setting (P1)

**Goal**: Keyboard, screen-reader, narrow, reduced-motion and no-script use.

**Independent test**: Keyboard-only and no-JS runs at 320–1200px with reduced
motion (AC09–AC12, AC14, AC19, AC21).

- [x] T028 [US3] Add keyboard and accessibility browser cases to `playwright/stacked-media-gallery.fixtures.pw.ts`: tab order equals item order, no hidden focus targets, arrows finite on navigation and inert inside the player, focus after preview activation without scroll, focusable ends (AC11, AC14).
- [x] T029 [US3] Implement the no-script presentation in `stacked-media-gallery.tsx` with the `noscript:` variant per [contracts/gallery-ui.md § Without scripting](contracts/gallery-ui.md#without-scripting): all items in order with names and captions, image links to full size, posters linked to MP4s, and no video data requests. An initial video-first SSR player may remain hidden with `preload="none"` per owner decision D28. Add `javaScriptEnabled: false` cases for AC21, and initial-HTML/reserved-height/no-console-error cases for AC19, in `playwright/stacked-media-gallery.pw.ts`. Coordinator direct recovery; no SSR agent transfer occurred.
- [x] T030 [US3] Add width cases to `playwright/stacked-media-gallery.fixtures.pw.ts` at 320, 375, 640, 900 and 1200px viewports: stage fits, item in front uncropped, no horizontal overflow, each visible peek ≥ 44px via `elementFromPoint` or the front item alone, control hit areas ≥ 44×44px (AC09).
- [x] T031 [US3] Add the mixed portrait/landscape fixture and AC10 cases (no crop or stretch, constant height across selection, controls not overlapped). Add motion-safe transitions with a `motion-reduce` override in the component and an AC12 case with `reducedMotion: "reduce"` (FR-008, FR-029).
- [x] T032 [US3] Perform and record the manual evidence in [quickstart.md §5](quickstart.md#5-manual-evidence-record-browser-os-version-outcome) (macOS Safari, iOS Safari, Android Chrome, VoiceOver, light/dark visual check) in the assignment work record. Each item records browser, OS, version and outcome, or is reported as an evidence gap.

## Phase 6: User Story 4 — Opt a group into the gallery (P2)

**Goal**: Authors opt section media in by reference; nothing else changes;
the lease page demonstrates it.

**Independent test**: The lease page shows the two-item gallery; all other
case-study pages match the baseline (AC13, AC18, AC22).

- [x] T033 [US4] In `src/components/ui/project-page/section.tsx`, render `section.gallery` in place of the section's images/videos (after subsections, before `additionalVideos`), keyed `${slug}:${ProjectGallery.id}`. Sections without `gallery` render exactly as before (FR-031, FR-032). The Frontend Specialist is the single editor.
- [x] T034 [US4] Implement the count-based fallback (FR-038, D24): none renders nothing; one image uses `ImageWrapper`; one recording uses `MediaPlayer` with `autoPlay: false, loop: false`. Wire it in `section.tsx` or the component. Add the recording-only and single-recording AC13 browser cases to `playwright/stacked-media-gallery.fixtures.pw.ts`.
- [x] T035 [P] [US4] Add the "Grouping media into a stacked gallery" section to `.github/skills/project-media/SKILL.md`, following [contracts/gallery-ui.md § Authoring](contracts/gallery-ui.md#authoring-fr-037): steps, the validation command and fixed behaviours (FR-037, D23).
- [x] T036 [US4] Author the lease gallery in `src/content/projects/lease-balance-calculation.ts` per [data-model.md § Integration instance](data-model.md#integration-instance-d15). Move the existing screenshot out of `images`, reference `projectVideos["autodash-lease-workflow-mobile"]`, and keep the copy verbatim (option (a) of A-08). Add AC22 and SC-001 (stage ≤ T002 baseline height ±1px at 375×800 and 1200×900) cases to `playwright/stacked-media-gallery.pw.ts`. Flag A-08 as an open publication decision in the work record.

## Phase 7: Cross-browser, CI and verification

- [x] T037 Add a `webkit` project to `playwright.config.ts` (Desktop Safari, testMatch the gallery specs only), enabled only when `PLAYWRIGHT_WEBKIT=1`. In the gallery specs, skip playback/seek cases on Linux WebKit with the reason "Playwright WebKit on Linux cannot decode H.264" (D18).
- [x] T038 In `.github/workflows/ci.yml`, change the browser install to `bunx playwright install --with-deps chromium webkit` and set `PLAYWRIGHT_WEBKIT=1` for the e2e step. Keep action pins unchanged. Do not modify `.github/workflows/release.yml` (D22). Confirm no npm dependency was added (FR-036).
- [x] T039 Run the gallery specs on macOS WebKit locally (`PLAYWRIGHT_WEBKIT=1 bunx playwright test stacked-media-gallery --project=webkit`) and record the outcome, including playback cases, in the work record.
- [x] T040 Run the AC18/SC-007 regression check: compare every `/projects/*` page against the T002 baseline (only the lease "The result" block may differ), confirm `/projects/autodash` still shows the mobile recording, and rerun existing `media.pw.ts`, `projects.pw.ts`, `media-player.test.tsx` and `project-page.test.tsx` unchanged.
- [x] T041 Compile the AC01–AC23 evidence matrix (automated test name, manual record or evidence gap) and SC-001–SC-008 outcomes in the assignment work record. A criterion without evidence is reported as not passing (SC-008).
- [x] T042 Obtain Independent Reviewer approval of the exact candidate SHA against its base, AC01–AC23 and the T041 matrix. F01/F02 are resolved. F03/F04 have explicit owner acceptance D28/D29. Reviewer approved exact tree `9af6183d978c229ce098c647e58e7322760c8fc0` against the stated base; no new findings.
- [x] T043 On the clean integrated SHA, run `bun run ci` and record the command, outcome, skips with reasons and SHA. Hand back branch, base and integrated SHAs, the evidence matrix, open owner decisions (A-08 caption or placement and the assumption ratifications) and limitations. Do not commit, push, merge or release without owner instruction.

## Dependencies

```mermaid
flowchart LR
  S["T001–T003 setup"] --> T4["T004 types"]
  T4 --> G["T005–T006 geometry"]
  T4 --> V["T007–T009 validation"]
  S --> H["T010–T012 fixture harness"]
  G --> U1["T013–T019 US1"]
  V --> U1
  H --> U1
  U1 --> U2["T020–T027 US2"]
  U1 --> U3["T028–T031 US3"]
  U2 --> U3
  U2 --> U4["T033–T036 US4"]
  V --> U4
  U3 --> M["T032 manual evidence"]
  U4 --> M
  U4 --> X["T037–T040 cross-browser, CI, regression"]
  M --> F["T041–T043 evidence, review, CI, handoff"]
  X --> F
```

- T005 and T007 write different files and may run concurrently after T004.
  T006 and T008 share a test file and run in order after their modules.
- T003 and T010 are independent of T004 and can run in parallel with the foundation.
- `stacked-media-gallery.tsx` is written by T013–T017, T021, T023, T024,
  T027, T029 and T031 in that order. T024 and T029 require a recorded
  ownership transfer to the SSR Specialist and back.
- `test/components/ui/stacked-media-gallery.test.tsx` is written by T006, T008,
  T018 and T025 in that order.
- `playwright/stacked-media-gallery.fixtures.pw.ts` is written by T019, T026,
  T027, T028, T030, T031 and T034 in that order. `playwright/stacked-media-gallery.pw.ts`
  is written by T012, T029 and T036.
- `playwright.config.ts` is written by T011, then T037 (Repository Scaffolder).
- T035 is independent once the contract is stable and may run any time after T007.
- If the T010 spike fails, fixture-dependent cases in T019, T026–T028, T030,
  T031 and T034 become Vitest DOM cases or documented evidence gaps per D16.
  The lease-page cases (T029, T036) are unaffected.

## Parallel examples

- After T004: T005 (geometry) ∥ T007 (validation) ∥ T010 (harness spike) ∥ T003 (clip).
- During US2/US3: T035 (author docs) ∥ any component task.
- After US4: T037 (Playwright config) ∥ T040 (regression comparison).

## Implementation strategy

The smallest useful local increment is Foundation + US1 (a working image
stack). This is **not** acceptance: all three P1 stories are required, and
US4 provides the only real-page integration. Deliver incrementally:
Foundation → US1 → US2 → US3 → US4 → Phase 7, with focused checks at each
step and full `bun run ci` only at T043.

## Requirement trace

| Requirement   | Tasks                              |
| ------------- | ---------------------------------- |
| FR-001–FR-008 | T004, T013–T017, T019              |
| FR-009–FR-013 | T005, T006, T014, T015, T030, T031 |
| FR-014–FR-022 | T020–T027                          |
| FR-023–FR-029 | T015–T018, T028, T029, T031, T032  |
| FR-030        | T029                               |
| FR-031–FR-035 | T004, T007–T009, T033, T036        |
| FR-036        | T011, T012, T038                   |
| FR-037        | T035                               |
| FR-038        | T007, T008, T019, T034             |
| AC01–AC03     | T019                               |
| AC04–AC08     | T025, T026                         |
| AC09–AC10     | T030, T031                         |
| AC11, AC14    | T018, T028                         |
| AC12          | T031                               |
| AC13          | T008, T019, T034                   |
| AC15          | T008, T009, T023, T026             |
| AC16–AC17     | T027, T032                         |
| AC18          | T012, T040                         |
| AC19, AC21    | T029                               |
| AC20          | T025, T026                         |
| AC22          | T036                               |
| AC23          | T026                               |
| SC-001–SC-008 | T036, T039–T043                    |
