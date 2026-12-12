# 004-A1 — Frontend specialist advisory: stacked media gallery

- **Brief:** `.project/assignments/004-A1-frontend-advisory.md` • **Branch:** `feat/004-stacked-media-gallery` • **Base/HEAD at inspection:** `88e6de7`. The working tree has untracked `.project/` and `specs/004-stacked-media-gallery/` only.
- **Mode:** read-only advisory. No source, test, spec or config edits. No install, build, commit or push. This record is the only file written.
- **Prior 004 records:** `004-A2-ssr-specialist.md` and `004-coordinator-decisions.md` existed at start. I read A2 so the two records can be reconciled. Agreements and the three deliberate divergences are listed in the last section.
- **Inputs read:**
  - the brief, `004-context.md`, outline v1.1, `AGENTS.md` and `.github/copilot-instructions.md`;
  - the constitution §V–VIII, the ui-and-state, testing and dependencies-and-ci standards, editorial guidance §§51–56, and `.github/skills/project-media/SKILL.md`;
  - the components `media-player.tsx`, `image-wrapper.tsx`, `app-modal/{image-viewer,modal}.tsx`, `image-list.tsx`, `media-list.tsx`, `project-page/{section,project-page}.tsx`, `container.tsx` and `diagram-exhibit/{diagram-tabs,diagram-canvas,exhibit,validate}.tsx`;
  - library and content files `src/lib/media-autoplay.ts`, `src/content/{types,project-media,loader}.ts` and `projects/{lease-balance-calculation,autodash,access-control-demo}.ts`, plus `src/theme/{base,theme}.css`;
  - tests and configuration: `test/components/ui/media-player.test.tsx`, `test/fixtures/media-speed.tsx`, `playwright/{media,diagram-exhibit}.pw.ts`, `playwright/theme-demo-unconfigured.config.ts`, `playwright.config.ts`, `vite.config.ts`, `eslint.config.js`, `tsconfig.json`, `.github/workflows/ci.yml`;
  - type definitions for Qwik 1.20.4 (`core.d.ts`, `testing/index.d.ts`), Qwik City (`lib/vite/index.d.ts`) and `playwright-core/browsers.json`.

## Verified facts this advice relies on (beyond `004-context.md`)

| #   | Fact                                                                                                                                                                                                                                                                                                                                 | Source                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| F1  | Existing image basis: the trigger is `width: min(100%, (w/h)*32rem)`, so a portrait screenshot renders 32rem (512px) tall.                                                                                                                                                                                                           | `image-wrapper.tsx:29`                                       |
| F2  | Existing video basis: `max-h-[min(75svh,48rem)]`, `preload="none"` (asserted in `test/components/ui/media-player.test.tsx:42`), and `key={props.src}`. Autoplay forces `controls=false`, muted playback and a 2× rate via `connectMediaAutoplay`.                                                                                    | `media-player.tsx:48,55,57,70,74`; `media-autoplay.ts:6-10`  |
| F3  | Real content-column widths. The container is `px-5 sm:px-8 lg:px-10 xl:max-w-[75%]`, and the grid is `lg:grid-cols-[minmax(0,1fr)_16rem] gap-12`. The main column is ≈280px at a 320px viewport, 335 at 375, 576 at 640, 836 at 900, 640 at 1024 and ≈516 at 1200. **No project page has a container ≥ 900px at a 1200px viewport.** | `container.tsx:17`; `project-page.tsx:18`                    |
| F4  | Container queries already exist: `@container` with `@min-[25rem]:` in `diagram-canvas.tsx:73`. The `noscript:` variant is `@media (scripting: none)` (`theme.css:2`). Reduced motion uses `motion-reduce:transition-none` throughout.                                                                                                | as cited                                                     |
| F5  | `eslint-plugin-qwik` recommended config sets `qwik/no-use-visible-task: "warn"`. There is no `useVisibleTask$` in `src/`. Client-only attach uses `useOn("qvisible")` plus a `noSerialize` disposer.                                                                                                                                 | `eslint.config.js`; `media-player.tsx:86-108`                |
| F6  | Arrow keys use `sync$` `preventDefault` plus a lazy handler. The existing `keyTarget` **wraps** (`% count`). The gallery must not wrap.                                                                                                                                                                                              | `diagram-tabs.tsx:17-24,40-44`                               |
| F7  | The lease mobile recording is H.264 with **no audio stream**, encoded at **780×1686**. Its poster is **780×1687**. The manifest declares **780×1736** with `autoPlay: true, loop: true`. The same entry is already published on `/projects/autodash` ("How I built it").                                                             | `ffprobe`/`sips`; `project-media.ts:76-89`; `autodash.ts:92` |
| F8  | The lease mobile screenshot is 400×850 (r≈0.471). The import is `?w=240;400`.                                                                                                                                                                                                                                                        | `sips`; `lease-balance-calculation.ts:3`                     |
| F9  | `test/fixtures/media-speed.mp4` is H.264, 240×136, 12 s, with no audio and no importer.                                                                                                                                                                                                                                              | `ffprobe`; grep                                              |
| F10 | Qwik City `PluginOptions.routesDir` exists (default `src/routes`). The Qwik optimiser already transforms `component$` defined under `test/`; `media-player.test.tsx:7` proves it. `tsconfig.json` includes `test` and `playwright`.                                                                                                  | `qwik-city/lib/vite/index.d.ts:84`                           |
| F11 | The Playwright WebKit revision required by 1.65.2 (`2388`) is already in the local cache. CI installs Chromium only (`ci.yml:50-51`, `release.yml:155-156`) on `ubuntu-latest`.                                                                                                                                                      | `browsers.json`; `~/Library/Caches/ms-playwright`            |
| F12 | `createDOM` uses Qwik's server DOM. It has no layout, no media pipeline and no focus model fidelity.                                                                                                                                                                                                                                 | `qwik/testing/index.d.ts`                                    |
| F13 | The only CSP is analytics `script-src`/`frame-src`. Inline `style` is unrestricted and already used.                                                                                                                                                                                                                                 | `src/lib/analytics.ts:10-11`                                 |

## Assumptions (owner unavailable)

- A1: The gallery is a project-page component only. The ≈280–836px column (F3) is the design envelope.
- A2: Gallery UI chrome is interface text, not approved marketing copy. This covers "Previous", "Next", "Item n of N" and "Try again". Gallery titles and captions reuse existing strings verbatim.
- A3: v1 ships one real integration (Q7). All other scenarios use a non-production fixture harness.
- A4: "Readable" means the active item keeps ≥ 75% of the width it would have alone. This is tunable and is a coordinator decision.

---

## Q1 — Layout fit

**Recommendation: a pure geometry function evaluated in render on server and client, resolved by CSS container-query units and one per-gallery literal threshold. No `ResizeObserver` and no client measurement.**

1. **Where it runs:** `galleryGeometry(items, active)` in a plain `.ts` module beside the component. It takes declared `w/h` and the active index and returns unitless numbers. It is called in the component body, so SSR and client output are identical and it is unit-testable. It never reads the DOM.
2. **Container width:** use CSS container queries, not `ResizeObserver`.
   - The wrapper is `@container` (`container-type: inline-size`), as in F4. Cards use `cqi` and `--stage-h` arithmetic.
   - `ResizeObserver` would need eager client JS (`useVisibleTask$` is lint-warned (F5); `qvisible` runs after first paint). The server cannot know the width, so the first paint would be wrong and would shift, failing AC19.
   - Container queries need Safari 16+, Chrome 105+ or Firefox 110+. That matches the existing `@container` use.
3. **Stage height (stable across selection):**
   - Formula: `--stage-h: min(32rem, 75svh, calc((100cqi − 2·44px) / r_min))`, where `r_min` is the most portrait aspect ratio in the gallery. The base declaration is `height: min(32rem, 75svh)` for browsers without `cqi`.
   - Items wider than the stage permits are width-limited and vertically centred (`aspect-ratio` plus `max-width`), never cropped. Height is therefore independent of the active index, without crushing portrait items in mixed galleries (see the A2 divergence below).
4. **Positioning model: overlap grows before size shrinks** (outline §2.3 flowchart G and §3 "increased overlap; reduce fitted size only as necessary"). The active card is centred. Each neighbour is scaled 0.9, layered behind the active card, and anchored outward at:
   - previous: `left: max(0px, 50% − A/2 − peekMax)`;
   - next: `right:` the mirror value;
   - where `A = --stage-h·r_active` and `peekMax = 0.65·(0.9·--stage-h·r_neighbour)`.

   This is the outline formula `sep = (A+B)/2 − overlap·min(A,B)`, with overlap starting at 0.35 and rising only as the container narrows. Per-card `r` values are inline custom properties written from render.

5. **Reducing from 3 to 1:** show neighbours only when the active card keeps ≥ 75% of its solo width (A4) _and_ each peek is ≥ 44px. For one item with natural width `N = basis·r`, the minimum container is `f(N) = min(0.75·N + 88, 88/0.25 = 352)` px. The gallery threshold is `max_i f(N_i)`, computed once per gallery so the layout never flips stack ↔ single on selection.
   - Map it **up** to a literal bucket class table, for example `{280: "hidden @min-[280px]:block", 320: …, 360: …}`, as A2 recommended. Tailwind only generates literal class strings.
   - Neighbours below the threshold are `display:none` and absent from focus and the accessibility tree before JS runs.
   - Worked example: lease (r≈0.449/0.471) has N≈241px and threshold ≈269px, bucket 280. It stacks at 320 (container 280; active 192px wide at 427px tall, 83%) and from 375 (active full 512px tall, peeks ≈47px) upward. A landscape-containing gallery gets threshold 352, bucket 360, so it is active-only at 320/375.
6. **Second-neighbour 0.81:** irrelevant in v1 (Q6 defers five). If added later, derive `0.9^depth` from one constant rather than adding a separate prop.
   - Outline §6 names the first-neighbour scale `secondaryScale` (default 0.90), which contradicts §2.1/§2.2. Do not expose `overlap`, `secondaryScale`, `maxImageHeight` or `maxVisible` props in v1. Make them module constants. No caller needs them, and each would need validation and tests (constitution V, "no speculative architecture").
7. **640 vs 32rem vs `min(75svh,48rem)`:** the repository wins. The outline's own rule is "640 … or the existing media-stage height if smaller".
   - The existing image stage is 32rem (F1), and the gallery is predominantly screenshots. Using 32rem keeps the lease "The result" section the same height after opt-in.
   - `75svh` from the video basis (F2) keeps native controls on screen on short viewports. The 640 figure comes from the outline's reference screenshot, not this site.
   - Express values in rem for the stage and px only for the WCAG target/peek (44px).

**Risks:** unregistered custom properties resolve `cqi` at the nearest container, so no intermediate element may be a container. A mixed gallery with a very wide item still shows that item letterboxed (acceptable under AC10). Threshold bucketing is conservative by up to one bucket step.

**Verification:**

- **Vitest unit** for `galleryGeometry` and the threshold:
  - equal portrait, mixed and landscape-only inputs;
  - first, middle and last active positions, with no phantom neighbour at either end;
  - `f(N)` boundary cases at peek exactly 44 and ratio exactly 0.75;
  - stage height independent of the active index;
  - bucket mapping always ≥ the threshold.

  Expected values come from hand calculation, not the function.

- **Vitest `renderToString`:** identical stage style for every `initialIndex`.
- **Playwright** at 320/375/640/900/1200 on the lease page and fixtures:
  - stage `boundingBox().height` is constant before and after image decode and after each selection;
  - the active rectangle is fully inside the stage;
  - each visible neighbour's exposed rectangle is ≥ 44px wide (measured with `elementFromPoint` at the peek centre, returning that neighbour's button);
  - `scrollWidth − clientWidth === 0`.

## Q2 — Video player

**Recommendation: add a gallery-owned active player (`GalleryVideo`, about 60 lines). Do not extend `MediaPlayer`.**

`MediaPlayer` is used on every project page, so changing it widens AC18 regression risk. Its contract conflicts with gallery needs in four ways:

- `preload="none"` is asserted by tests;
- it owns a `<figure>` and caption, but the gallery has one shared caption;
- it couples to the autoplay preview policy (controls hidden, 2×);
- it exposes no element handle or restore hook.

Replicate its `<video>` classes, `playsInline` and the failure copy and link ("This video could not be loaded. Open the MP4 directly"). Consider extracting a shared class constant later, outside 004.

**Lifecycle (in the gallery component):**

- **State:**
  - `active` (index) and `generation` (number) are signals;
  - `positions` is a `useSignal<Record<string, number>>`, replaced rather than mutated;
  - `status` is `'idle'|'error'` per active video, with `attempt` as the retry counter;
  - `videoRef` is a `useSignal<HTMLVideoElement>()`, which is element-ref serialisable as in `media-player.tsx`.
- **Switch, inside the selection QRL (always client-side, so no task-cleanup gap):**
  1. If the outgoing item is a video and `v.readyState >= HAVE_METADATA`, save its position: `positions[id] = v.ended ? v.duration : v.currentTime`.
     - If metadata has not loaded, keep any earlier saved value and never write an uninitialised 0.
  2. Call `v.pause()`, `v.removeAttribute('src')` and `v.load()`.
  3. Then run `generation.value++` and `active.value = next`.
- **Incoming player:** `<video key={`${id}:${attempt}`} src poster controls playsInline preload={positions[id] === undefined ? "none" : "metadata"} aria-label={title} aria-describedby={captionId}>`.
  - Capture `const gen = generation.value` in render. In `onLoadedMetadata$`, run `(_, el) => { if (gen !== generation.value) return; … }` and then restore the saved time, clamped to `el.seekable.end(last)` or else `el.duration`.
  - If `seekable.length === 0`, leave the time at 0 (the outline's "restart at zero").
  - Never call `play()`. A completed video restores to the end state, and native play restarts from 0.
- **Preload:** `"metadata"` only when a position must be restored. This differs from the outline (§4.1, "preload metadata for active") in favour of the repository's bandwidth posture (F2), and it agrees with A2 D1.
  - The initial server-rendered active video and first-time promotion are `preload="none"`, so no bytes load until the visitor presses play.
  - Fully reachable states still need metadata only for restore. AC08 is unaffected because inactive items have no `<video>` at all.
- **Teardown on unmount:** A2's client-reached task (`track(() => playerActivated.value)`, with `isBrowser` and a `cleanup` that runs the same release function) is the primary mechanism. Set `playerActivated` in `onPlay$` and in the selection handler.
  - The backstop is the HTML rule that removing a media element pauses it.
  - Key the gallery by `slug:groupId` so SPA navigation between projects remounts it.
- **Ignore `autoPlay`/`loop`:** do this at the adapter boundary. `toGalleryItem(video: ProjectMedia)` picks only `id, title, label, src, poster, width, height, caption`. The gallery item type has no `autoPlay`, `loop` or `muted`, so they cannot leak through and `connectMediaAutoplay` is never imported. Without autoplay there is also no 2× rate.
- **Error:** `onError$` sets `status='error'` for that ID. Keep the poster and caption, show the `role="status"` message with the direct MP4 link and a "Try again" button (`attempt++` remounts), and leave navigation enabled.
  - A missing or broken poster `<img onError$>` falls back to a neutral `aspect-ratio` box with the title and a play glyph.

**Risks:**

- `loadedmetadata` can fire before the lazy QRL resolves. Qwik replays it to the handler, but if it ever races, the restore is lost. Mitigate by also attempting the restore in `onCanPlay$` behind the same guard, which is idempotent.
- `HAVE_METADATA` is unavailable in SSR, so use the literal `1`.
- The manifest/encode mismatch (F7) letterboxes about 3% in an `object-contain` card. Report it to the media owner. It does not block 004.

**Verification:**

- **Vitest `createDOM`:**
  - at most one `<video>` in the gallery;
  - an inactive video renders `<img>` with no `<video>`, `src` or `source`;
  - no `autoplay`, `loop` or `muted` attribute even when the manifest sets `autoPlay: true, loop: true`;
  - `preload="none"` on the initial render.
- **Playwright on a seekable fixture:**
  - AC04: promoted video `paused === true` after `loadeddata`.
  - AC05: play, wait until `currentTime > 2`, then select another item. The old handle is `{paused: true, connected: false}` and the only `<video>` belongs to the new item.
  - AC06: return to the first video, `|currentTime − saved| ≤ 1`, still paused.
  - AC07: ten rapid clicks across video/image/video yield exactly one `<video>`, no `pageerror` and no element playing.
  - AC08: no request for an inactive item's `.mp4` URL. Posters are allowed.
  - Unmount: hold a handle, SPA-navigate, then `paused && !isConnected`.

## Q3 — Full-size viewing

**Recommendation:**

- **Images:** reuse `ImageViewer` unchanged, as one instance per gallery bound to the active image. Selection cannot change while the modal is open. The active image trigger copies `ImageWrapper`'s progressive link: `<a href={fullSrc ?? src} aria-haspopup="dialog" aria-label="Enlarge image: {alt}" preventdefault:click>` (`image-wrapper.tsx:22-30`).
  - Do not embed `ImageWrapper` itself. It brings its own `<figure>`, caption, "View full size" button and 32rem width rule, which conflict with the stack's geometry and shared caption.
  - Keep a "View full size" text button in the shared caption row for parity with existing pages.
- **Video:** native fullscreen is sufficient, as outline §4.3 allows when no video viewer exists (none exists).
  - The fullscreen button in the native controls puts the _same_ element in fullscreen. There is never a second player, and time continuity is inherent.
  - Do not add a custom fullscreen button in v1. iOS needs `webkitEnterFullscreen` branching, and the native control already covers it.

**What is testable:**

- In the image viewer, Playwright covers the existing pattern from `media.pw.ts:117-160`: Enter on the trigger opens the dialog with the correct `fullSrc` and the dialog contains the active caption. Escape then closes it, focus returns to the trigger, and the active index, count and caption are unchanged (AC16).
- In Chromium, call `video.requestFullscreen()` after a real click (Playwright `evaluate` runs with a user gesture). Then assert:
  - `document.fullscreenElement` is the gallery's only `<video>`;
  - after `document.exitFullscreen()`, the same element is connected with the same `currentTime` ±0.1 and the gallery `<video>` count is still 1.
- The native fullscreen _button_ is in the UA shadow DOM, so it is not automatable. Record it as a manual check on macOS Safari, iOS Safari and Android Chrome (AC17).

## Q4 — Accessibility and interaction

**Recommendation:**

- **Semantics:**
  - Outer `<figure aria-labelledby={titleId}>`, matching the repository's media pattern (`ImageWrapper` and `MediaPlayer` are figures). Not a landmark.
  - Title as `<h3>`, consistent with `media-list.tsx:11`, with the device label as a muted `<span>` "(Mobile)".
  - Active caption in `<figcaption>`.
  - No `aria-roledescription="carousel"` and no per-slide `role="group"`. Only one item is ever fully presented and the inactive ones are plain buttons. APG advises roledescription only when needed, and its verbosity outweighs the benefit here.
- **Item name:** optional `label` on the gallery entry. The fallback is video `title` or image `alt`, so the lease integration needs no new copy.
- **Live region:** a visually hidden `<p aria-live="polite" aria-atomic="true">`, **empty in SSR**, set only by user selection. Text: `Item {n} of {N}, {image|video}: {name}`.
  - The visible "n / N" counter is not live.
  - No playback events are announced.
- **Indicators:** `<button type="button" aria-label="Show item {n} of {N}: {name}" aria-current={active ? "true" : undefined}>` with 44×44px hit areas and a small visual dot.
  - Prev/next: `aria-label="Previous item"`/`"Next item"`.
  - **Use `aria-disabled="true"` plus a no-op at the ends, not `disabled`.** Disabling the focused Next button on the last item would drop focus to `<body>` (browser focus fix-up), which breaks "keep focus on stable navigation controls".
- **Neighbour previews:** `<button aria-label="Show item {n} of {N}, {image|video}: {name}">` containing `<img alt="">` (the preview or poster) and a decorative play glyph for videos. There is no `<video>` inside a button.
  - Previews are in DOM order (previous, active, next) and use z-index for layering, so tab order equals original order.
  - Items outside ±1 are not rendered.
- **Focus transfer:** the active slot is a persistent `<div role="group" tabIndex={-1} aria-label="{name}, item {n} of {N}">` that is **never unmounted**. It wraps the active image link or the `<video>`.
  - When the activated control was a neighbour preview, which unmounts on promotion, focus the slot synchronously in the same handler with `focus({ preventScroll: true })`. No post-render timing or `useVisibleTask$` is needed.
  - Prev/next and indicators persist, so focus stays on them.
  - The image viewer returns focus to its opener (already proven in `media.pw.ts`).
- **Arrow keys:**
  - Left/Right only, finite with no wrap. Write a new `galleryKeyTarget(event, index, count)` that returns `undefined` at the ends and when Alt, Ctrl or Meta is held. Do not reuse the wrapping `keyTarget`.
  - Attach to the navigation group (prev, indicators, next) and to neighbour preview buttons, with `sync$` `preventDefault` as in `diagram-tabs.tsx:40-44`. Never attach to the active slot or anything containing the `<video>`, so native seek keys are untouched.
- **Reduced motion:** `motion-safe:transition-[translate,scale,opacity] motion-safe:duration-[220ms] motion-safe:ease-out`, together with `motion-reduce:transition-none`. Layout is final without transition.
- **Swipe: deferred.** Buttons are a complete alternative (outline §5.2). Swipe would need `touch-action: pan-y`, gesture thresholds and exclusion of the video area to avoid stealing scrubbing. It would also need touch emulation tests, and it adds risk with no acceptance criterion depending on it.
- **Without scripting:** follow the 003 `noscript:` precedent and A2's Q2 plan.

**Risks:** screen readers differ on announcing `aria-current="true"` on buttons. The visible state and the live region carry the meaning too. Two galleries on one page need `useId()`-scoped IDs, as in 003 `ids.ts`.

**Verification:**

- **Vitest `createDOM`:** names and `aria-current`; the live region is empty at SSR and contains the expected text after a click; `aria-disabled` at the ends; no wrap on ArrowRight at the last item; `galleryKeyTarget` unit cases.
- **Playwright with keyboard only:**
  - Tab through and assert the order. Press ArrowRight from Next and assert selection without page scroll (`scrollY` unchanged).
  - Activate the last item with Next and assert Next is still focused.
  - Activate a neighbour preview by Enter and assert `document.activeElement` is the active slot and `scrollY` is unchanged.
  - Focus the `<video>` and press ArrowRight. Selection is unchanged.
  - Use `emulateMedia({ reducedMotion: 'reduce' })` and assert the computed `transition-duration` is `0s` and selection still works.
- **Manual:** a VoiceOver (macOS/iOS) pass recorded as evidence.

## Q5 — Data contract

**Recommendation: one optional field on `ProjectSection` that references existing objects.**

```ts
// src/content/types.ts
export type ProjectGalleryItem =
  | { kind: "image"; image: ProjectImage; label?: string }
  | { kind: "video"; video: ProjectMedia; label?: string };

export type ProjectMediaGallery = {
  id: string; // stable per page; used for keys/remount
  title: string; // reuse existing copy verbatim (see Q7)
  deviceLabel?: string; // e.g. "Mobile"
  items: ProjectGalleryItem[]; // ≥ 2 for a stack; order = display order
};

export type ProjectSection = { /* existing */ gallery?: ProjectMediaGallery };
```

- **No duplicated assets:**
  - Items hold the same image import object (`{...BalanceMobile, fullSrc, alt, caption}`) and the same `projectVideos[...]` entry.
  - Items moved into a gallery are removed from that section's `images`/`videos`.
  - `section.tsx` renders `<StackedMediaGallery>` at the `ProjectImages` position (`section.tsx:111`), so non-opted-in sections are byte-identical (AC18).
  - Section-level only in v1. `Project.images` and `Project.videos` stay as they are.
- **Discriminant:** use `kind`, matching 003 `paint` items. A wrapper object rather than an intersection keeps `ProjectImage` and `ProjectMedia` untouched.
- **`tracks`/`transcript`:** do not add them to `ProjectMedia` now. No assets exist, the recordings have no audio stream (F7), and an optional field with no producer is speculative.
  - Give `GalleryVideo` an optional internal `tracks?` prop shaped like `MediaPlayerProps.tracks` (`media-player.tsx:28-33`) so a later addition is one line.
  - The existing site-wide video-only text-alternative question applies equally to `MediaPlayer` and is not introduced by 004. Log it separately.
- **Validation:** a pure `validateGallery(group)` in the component folder returns `{ items, problems }`. It checks:
  - ≥ 1 item;
  - unique keys (video `id`, image `src`);
  - finite positive `w/h` and `width/height`;
  - non-empty `src`;
  - non-empty `poster` for video;
  - non-empty `alt`.
  - **Gate:** a Vitest content test iterates `import.meta.glob("~/content/projects/*.ts", { eager: true })` and asserts zero problems for every `section.gallery`. It also checks that no gallery item also appears in the same section's `images`/`videos`, and that the gallery `id` is unique per page.
  - **Runtime:** the adapter drops invalid items, rendering 0 → nothing and 1 → the single presentation, rather than throwing. This agrees with A2: a thrown render is a page 500, whereas 003's exhibit throws.
  - TypeScript `satisfies Project` gives structural checks at `build.types`.

**Risks:**

- One gallery with 0 or 1 items is valid data but useless. The content test should require ≥ 2 for authored galleries.
- Declared dimensions are not verified against files (F7). An optional media-probe check is out of scope.

**Verification:**

- **Vitest unit:** `validateGallery` success, failure and boundary cases, including duplicate ID, zero width, empty poster and 0/1/2 items.
- **Vitest content test** over all projects.
- **`bun run build.types`**.
- **Vitest render:** a section without `gallery` renders as before (the extended `project-page.test.tsx` cases).

## Q6 — `maxVisible: 5`

**Recommendation: defer. Do not ship the prop or the code path in v1.**

- **It is unreachable on real pages.** The widest project column is ≈836px at a 900–1023px viewport and ≈516px at 1200 (F3). The outline's "≥ 900px container" tier never occurs.
- **It does not fit.** For lease-like portrait items at the 32rem basis, a 3-stack needs ≈499px at overlap 0.35. A 5-stack (0.81 second ring) needs ≈741px, which only a few viewport bands would show, with second-ring peeks that are visually noisy.
- **No content needs it.** No section has ≥ 5 related assets. Lease has 2 (Q7). The outline forbids fabricating assets.
- **It costs.** It adds a second ring to geometry, buckets, z-ordering, focus order, tests and the visual check. The outline marks it "optional".
- Defer as a recorded follow-up. The geometry function's `depth` loop can be generalised later without changing the data contract.
- AC02 ("5+ items") remains testable with five _items_ while showing at most three. Keep AC02 and change its pass condition to "≤ 3 visible".

**Verification:** Playwright fixture with 5 mixed items. At every width, ≤ 3 cards are visible; ArrowRight × 4 reaches item 5 in order; no item is duplicated; stage height is constant.

## Q7 — Integration and browser evidence

**Real page: lease-balance "The result"**

The gallery would hold two items: the existing mobile screenshot and `autodash-lease-workflow-mobile`.

- **Title:** "Choose leases and inspect balances", the existing manifest title, verbatim. Device label "Mobile".
- **Captions:** existing captions, verbatim.
- **Editorial flag:** no copy changes and no new assets, but the recording is _placed_ on a page that does not render it today. It is already public on `/projects/autodash` and listed for this slug in `projectMedia`. Record this as a coordinator assumption pending owner ratification before publication (editorial guidance §51).

The manifest's `autoPlay`/`loop` are ignored in the gallery only. The autodash page keeps autoplaying.

This page proves:

- AC01-like two-item fit;
- AC03/AC04/AC05/AC06 (image ↔ video);
- AC08, AC09, AC11–AC14, AC16, AC17 and AC19;
- AC18 on all other pages, on the production build.

**Other cases: a fixture-route harness outside `src/routes`, served by a separate Vite SSR dev server on its own port.** This is not a test-only route in the production app, and Vitest DOM alone cannot cover it.

- **Location:** `test/fixtures/gallery-routes/` (`layout.tsx` plus one `index.tsx` that selects scenarios with a `?case=` query, or one folder per case). The cases are:
  - three portrait images;
  - five mixed items;
  - two videos and one image (AC07 rapid video ↔ video);
  - landscape and portrait mixed;
  - broken poster and broken MP4 (AC15);
  - one item and empty (AC13);
  - two galleries on one page;
  - a data-change toggle (AC20);
  - an unmount toggle and a `Link` away (AC17).
- **Fixture media:**
  - Images: reuse existing repository screenshots (`src/media/autodash/imgs/*Mobile*`, a desktop one for landscape). They are imported only by the fixture and never published by it.
  - Video: `test/fixtures/media-speed.mp4` (landscape, F9) plus one generated synthetic portrait H.264 clip (about 100 KB, test pattern, 1 s keyframes for ±1 s seeks, `+faststart`) in `test/fixtures/`. This is a test asset, not portfolio evidence.
- **Config:** `playwright/gallery-fixtures.vite.config.ts` extends `vite.config.ts` with `qwikCity({ routesDir: "test/fixtures/gallery-routes" })` (F10).
  - `playwright.config.ts` gains a second `webServer` entry (`vite --mode ssr -c … --port 4179 --strictPort`) and a project `gallery-fixtures` with `baseURL` 4179 and `testMatch: /stacked-media-gallery\.fixtures\.pw\.ts/`.
  - The default `chromium` project ignores that file.
  - Both run under `bun run test.e2e`/`ci`, unlike the separately selected 001 `theme-demo-unconfigured.config.ts`, which can rot.
- **Production-isolation guarantee:**
  1. **Structural:** the production configs (`vite.config.ts` as used by `qwik build`/`build.docker`, and `adapters/bun/vite.config.ts`) are unchanged and use the default `src/routes`. No file under `src/` imports from `test/`. Fixture routes therefore cannot enter the route manifest, server bundle or Docker image routing.
  2. **Checked:** in the default production project (port 4177), `request.get('/<fixture path>')` returns 404. A unit or CI check asserts that the fixture route marker string is absent from `dist/` and `server/` after build.
- **Why not the alternatives:**
  - An env-gated route in `src/routes`, as A2 analysed, ships in production and depends on configuration.
  - Vitest DOM has no layout, media pipeline or real focus (F12). Keep it for state and markup.
- **Risks:**
  - Dev-mode Qwik differs from production in QRL loading. Fixtures prove component behaviour; the lease page on the production build proves SSR markup, CLS and network.
  - Vite dev cold-compile adds about 10–20 s per run.
  - The `routesDir` outside `src` approach needs a short spike. **Fallback if the spike fails:** Vitest DOM for state cases, the lease page for browser cases, and AC02/AC07/AC10/AC15 browser evidence escalated as a recorded gap. Do not add a production route.

## Q8 — Cross-browser

**Recommendation: add a `webkit` Playwright project scoped to the gallery specs only, for both the production lease page and the fixtures. Gate playback-dependent tests on Linux WebKit, and keep a short manual Safari/iOS check.**

- **Why:**
  - The outline requires Safari evidence.
  - WebKit has distinct behaviour in exactly the risky areas: `cqi`/container queries, focus on `<video>` and buttons (macOS Safari does not tab to buttons by default unless "Press Tab to highlight each item" is enabled), `seekable` and `currentTime` restore, and `preload` handling. `media-autoplay.ts:71` already documents a WebKit-specific quirk.
- **Constraint:** Playwright's Linux WebKit build cannot decode H.264 MP4, and all site and fixture videos are H.264 (F7, F9). On `ubuntu-latest`, run WebKit for layout, keyboard, focus, selection, viewer and network-absence tests. Annotate the playback, seek and restore tests with `test.skip(browserName === 'webkit' && process.platform === 'linux', 'Playwright Linux WebKit lacks H.264')`.
  - This is an explicit capability gate, not a flake mask.
  - Run those tests locally on macOS (the WebKit revision is cached, F11) and record the results as evidence.
  - Alternative: make the synthetic fixture clip VP9/WebM so lifecycle logic runs everywhere. This proves the lifecycle, not the production codec. Coordinator decision.
- **Cost:**
  - Change `bunx playwright install --with-deps chromium` to `… chromium webkit` in `ci.yml` and `release.yml`. That adds roughly 100–150 MB download and about 1 minute of install.
  - Gallery specs add about 30–60 s.
  - There is no new npm dependency, which is within the dependencies-and-ci standard.
  - Playwright WebKit is not shipping Safari. Run a manual pass on real macOS Safari and iOS Safari for the native fullscreen button, VoiceOver and touch.
- **Verification:** the CI run shows the `webkit` project executing the gallery spec with the expected skips listed. The local macOS run shows all tests passing, including playback.

---

## Reconciliation with A2 (SSR)

- **Agree:**
  - CSS-first geometry with no `ResizeObserver`;
  - bucketed literal container classes;
  - `preload="none"` for the initial active video;
  - selection logic in handlers;
  - the client-reached task for unmount cleanup;
  - `useOn` over `useVisibleTask$`;
  - the `noscript:` fallback;
  - `ProjectSection.gallery?` with item references;
  - Vitest content validation and no throw in render;
  - `kind` discriminant;
  - gallery keyed per project;
  - native fullscreen.
- **Diverge (decisions for the coordinator):**
  1. **Stage height.** A2 uses `100cqi / r_max` with max 640/768, which shrinks the most landscape item to fit. With a landscape item at a 335px column, that gives a ≈200px-tall stage and a ≈90px-wide portrait active item. I recommend `min(32rem, 75svh, (100cqi − 88px)/r_min)`, with wider items width-limited and centred. Height stays stable and portrait readability is preserved.
  2. **Fit order.** A2 shrinks H to the fixed-overlap stack width (`100cqi/stackFactor`): lease at a 375px viewport would be ≈328px tall. I recommend increasing overlap first (edge-anchored neighbours) and keeping the full 512px with ≈47px peeks. This follows outline §2.3/§3.
  3. **Fixture harness.** A2 recommends no fixture route and escalating AC02/AC07. I recommend fixture routes outside `src/routes`, on a separate dev server (Q7), which satisfies A2's isolation concerns structurally.

## Coordinator decisions requested

| ID  | Decision                                                         | Recommendation                                         |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| FD1 | Stage basis                                                      | `min(32rem, 75svh, …)`; not 640                        |
| FD2 | Fit order and readability floor                                  | Overlap first; active ≥ 75% of solo width; peek ≥ 44px |
| FD3 | `maxVisible: 5` and config props                                 | Defer 5; no configuration props in v1                  |
| FD4 | Swipe                                                            | Defer                                                  |
| FD5 | Lease integration placement of an already-published recording    | Approve as an assumption pending owner ratification    |
| FD6 | Fixture harness via `routesDir` on a separate dev server         | Adopt after a spike; fallback recorded                 |
| FD7 | WebKit project with a Linux H.264 gate, plus manual Safari/iOS   | Adopt                                                  |
| FD8 | Report the manifest/encode dimension mismatch to the media owner | Not a 004 blocker                                      |

## Ownership and handoffs

- **Frontend (implementation):** geometry module, gallery component, `GalleryVideo`, keyboard and focus, live region, adapter and validation, fixtures and specs.
- **SSR (A2):** initial markup contract, payload size, unchanged headers and CLS checks.
- **Both edit `section.tsx`:** agree on a single editor (Frontend recommended) and an acceptance check: raw HTML for the lease page contains the gallery figure, `1 / 2`, and no `<video` unless the first item is a video.
- **Content:** lease group composition (FD5).
- **Media owner:** F7 dimensions.
