# Quickstart: Stacked media gallery

This is the validation and run guide for implementers and reviewers. It
proves the feature against [spec.md](spec.md) acceptance criteria. Behaviour
details are in [contracts/gallery-ui.md](contracts/gallery-ui.md), and data
and geometry rules in [data-model.md](data-model.md). It does not contain
implementation code.

## 1. Preflight

```sh
git branch --show-current          # feat/004-stacked-media-gallery (or the assigned worktree branch)
git rev-parse HEAD                 # record; plan base is 88e6de7
git status --short                 # only expected untracked/assigned files
git remote -v
bun --version                      # 1.4.5 (matches package.json packageManager)
bun install --frozen-lockfile
bunx playwright install chromium webkit
```

Confirm the owner has approved the spec, plan and tasks and authorised local
implementation. Stop if not. Confirm no concurrent work touches
`src/content/types.ts`, `section.tsx`, `playwright.config.ts` or `ci.yml`.

## 2. Baseline (before any edit)

```sh
bun run test.unit
bun run test.e2e
```

Record pass/fail counts and any pre-existing failures in the work record.
Capture full-page screenshots of each `/projects/*` page at 375×800 and
1200×900 for the AC18 comparison. Save them under the session or work-record
area, not in the repository.

## 3. Focused checks during development

| Purpose                      | Command                                                                                          | Expected                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Geometry, validation, render | `bun run test.unit -- stacked-media-gallery`                                                     | All pass; hand-computed thresholds match                          |
| Content validation           | `bun run test.unit -- project-galleries`                                                         | Every project gallery valid; lease gallery has 2 items            |
| Existing media unchanged     | `bun run test.unit -- media-player project-page`                                                 | Unchanged assertions pass                                         |
| Lease page and regressions   | `bunx playwright test stacked-media-gallery.pw.ts media.pw.ts projects.pw.ts --project=chromium` | Pass                                                              |
| Fixture scenarios            | `bunx playwright test --project=gallery-fixtures`                                                | Pass (3/5 items, video↔video, errors, two instances, data change) |
| WebKit (macOS)               | `PLAYWRIGHT_WEBKIT=1 bunx playwright test stacked-media-gallery --project=webkit`                | Pass, including playback on macOS                                 |
| Types and lint               | `bun run build.types && bun run lint`                                                            | Clean; no new `qwik/no-use-visible-task` warnings                 |

Linux WebKit runs report playback and seek cases as **skipped** with the
reason "Playwright WebKit on Linux cannot decode H.264". Other WebKit cases
must pass.

## 4. Scenario validation

Run against the production build (`bun run build.docker && PORT=4177 bun
server/entry.bun.js`) unless the scenario says fixture server (port 4179,
started by Playwright).

| #   | Scenario               | Steps                                                                                           | Expected                                                                                                                                                                                                          | AC                 |
| --- | ---------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1   | Lease gallery renders  | Open `/projects/lease-balance-calculation`, "The result"                                        | Title "Choose leases and inspect balances (Mobile)"; screenshot in front; recording behind as poster with play indicator; "1 / 2"; stage height ≤ baseline screenshot image height (±1px) at 375×800 and 1200×900 | AC01, AC19, SC-001 |
| 2   | Select recording       | Activate the recording preview                                                                  | Player with controls, paused; caption and count "2 / 2" update; one announcement                                                                                                                                  | AC03, AC04, AC11   |
| 3   | No unrequested video   | Load the page and record network                                                                | No `.mp4` request until play is pressed                                                                                                                                                                           | AC08, SC-003       |
| 4   | Switch mid-play        | Play past 2s, press Previous                                                                    | Old element paused and detached; no `<video>` remains; audio stops                                                                                                                                                | AC05               |
| 5   | Return                 | Press Next                                                                                      | Restored within ±1s; paused                                                                                                                                                                                       | AC06, SC-004       |
| 6   | Rapid navigation       | Fixture: 10 quick switches across video/image/video                                             | ≤ 1 `<video>`; nothing playing; no page errors                                                                                                                                                                    | AC07, SC-002       |
| 7   | Widths                 | Viewports 320, 375, 640, 900, 1200                                                              | Fits; front item uncropped; no horizontal scroll; peeks ≥ 44px or front only                                                                                                                                      | AC09, AC10         |
| 8   | Five mixed items       | Fixture                                                                                         | ≤ 3 visible; constant height; all reachable in order                                                                                                                                                              | AC02               |
| 9   | Keyboard               | Tab through; arrows on nav; arrows inside the player                                            | Order matches items; ends `aria-disabled` but focusable; arrows in the player only seek                                                                                                                           | AC11, AC14         |
| 10  | Reduced motion         | `reducedMotion: "reduce"`                                                                       | No transition; selection works                                                                                                                                                                                    | AC12               |
| 11  | 0/1/2 items            | Fixture: image-only, recording-only, mixed                                                      | Nothing / existing single presentation (single recording: controls, no autoplay or loop) / valid stack                                                                                                            | AC13               |
| 12  | Errors                 | Fixture with missing video and missing poster                                                   | Error text, link and "Try again"; neutral box; other items selectable                                                                                                                                             | AC15               |
| 13  | Image viewer           | Enlarge the active image; Escape                                                                | Correct `fullSrc`; focus returns; state kept                                                                                                                                                                      | AC16               |
| 14  | Fullscreen and unmount | Chromium `requestFullscreen`; then client-navigate away                                         | Same element; time kept; afterwards nothing playing                                                                                                                                                               | AC17               |
| 15  | Regression             | Compare against the baseline screenshots; run existing suites                                   | No change on non-opted-in pages; the autodash recording still shows on `/projects/autodash`                                                                                                                       | AC18, SC-007       |
| 16  | Data change            | Fixture toggles the item list                                                                   | Same item kept or nearest; removed recording stops                                                                                                                                                                | AC20               |
| 17  | No scripting           | `javaScriptEnabled: false`                                                                      | All items in order with captions and links; a video-first SSR `<video preload="none">` may remain hidden; no `.mp4` requests                                                                                      | AC21               |
| 18  | Isolation              | `curl -sI http://127.0.0.1:4177/gallery-fixtures/` and `grep -r "gallery-fixture-marker" dist/` | 404; no matches                                                                                                                                                                                                   | FR-036             |
| 19  | Integration content    | Inspect "The result"                                                                            | Screenshot then recording; existing alt and captions verbatim; screenshot not repeated separately                                                                                                                 | AC22               |
| 20  | Visit-only positions   | Play, switch, return (kept); reload                                                             | Position starts at 0 after reload; `localStorage`/`sessionStorage` unchanged                                                                                                                                      | AC23               |

## 5. Manual evidence (record browser, OS, version, outcome)

- **macOS Safari**: scenarios 2, 4, 5, 9 and 13; the native fullscreen
  button keeps position; Tab with "Press Tab to highlight each item" on.
- **iOS Safari** (device or Simulator): tap previews; play inline; native
  fullscreen and back; position kept; no horizontal scroll at 375.
- **Android Chrome**: tap navigation; inline play; fullscreen.
- **VoiceOver (macOS or iOS)**: figure name, item names, one announcement
  per selection, no announcements during playback.
- **Visual**: the gallery uses existing borders, radius, focus ring and
  colours in light and dark theme. No empty frames or duplicate cards.

Any item that cannot be run is reported as an evidence gap (SC-008); it is
not counted as a pass.

**Owner-accepted limitations (D28–D29, 2026-12-12):** a no-script
video-first gallery may retain its initial SSR video element in the hidden
interactive stage, provided the ordered poster/MP4-link fallback is visible
and no video data is requested. Native Safari/iOS/Android and VoiceOver were
not manually tested. Their evidence gaps are accepted for this local feature
implementation based on the implemented semantic/keyboard/focus/live-region/
reduced-motion practices and automated coverage; this is not native AT/device
verification.

## 6. Final verification

On the clean integrated SHA:

```sh
bun run ci        # fmt.check, lint, build.types, build, test.all, then removes dist/
```

Record the command, outcome, skips with reasons, and the SHA. Do not commit,
push or release without owner instruction.

## Authoring a gallery

See [contracts/gallery-ui.md § Authoring](contracts/gallery-ui.md#authoring-fr-037)
and the gallery section added to `.github/skills/project-media/SKILL.md`.
