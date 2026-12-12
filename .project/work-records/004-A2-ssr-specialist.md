# 004-A2 — SSR specialist advisory: stacked media gallery

- **Brief:** `.project/assignments/004-A2-ssr-advisory.md` • **Branch:** `feat/004-stacked-media-gallery` • **Base:** `88e6de7` (HEAD at inspection; working tree only has untracked `.project/` and `specs/004-stacked-media-gallery/`)
- **Mode:** Read-only advisory. No source, test, spec or config edits. No build, install, commit or push. This record is the only file written.
- **Prior 004 records:** none found in `.project/work-records/`.
- **Inputs read:** brief, `004-context.md`, outline v1.1, `AGENTS.md`, `.github/copilot-instructions.md`, `.github/skills/runtime-analytics/SKILL.md`, `docs/governance/standards/ui-and-state/STANDARD.md`, `src/routes/projects/[slug]/index.tsx`, `src/routes/layout.tsx`, `src/components/ui/project-page/*`, `media-player.tsx`, `image-wrapper.tsx`, `image-list.tsx`, `media-list.tsx`, `src/content/{loader,types}.ts`, the lease project module, `src/routes/sitemap.xml/*`, `src/entry.{ssr.tsx,bun.ts}`, `src/lib/{response-compression,analytics,media-asset,media-response,media-autoplay}.ts`, `eslint.config.js`, `vite.config.ts`, `playwright.config.ts`, `playwright/{media,diagram-exhibit}.pw.ts`, the 003 diagram-exhibit component and `specs/003-diagram-exhibit/{research,plan}.md`, and Qwik 1.20.4 `core.d.ts`/`core.mjs`.

## Facts this advice relies on (verified)

1. **Rendering path:** Bun `fetch` (`src/entry.bun.ts`) sends MP4 `/assets/*.mp4` to `createMediaResponse` (Range/206 support, `immutable`). Other static files go to `staticFile`. Everything else goes to the Qwik City `router` and `renderToStream` (`src/entry.ssr.tsx`), then `addAnalyticsContentSecurityPolicy` and `compressPublicHtml` (gzip with a sync flush).
2. **HTML cache policy:** `src/routes/layout.tsx` `onGet`/`onHead` sets `public, max-age=5, stale-while-revalidate=3600` on every page. The project route has no cookies or personalised output. The `routeAction$` for the demo applies only to `access-control-demo`.
3. **CSP:** `src/lib/analytics.ts` sets only `script-src 'self' 'unsafe-inline'; frame-src 'self'`. There is no `style-src`, so inline `style` attributes (already used by `ImageWrapper` and `NativeVideo`) are allowed.
4. **Existing video convention:** `NativeVideo` renders `preload="none"`, `controls`, `playsInline`, `key={src}`, poster, an explicit `aspect-ratio` and `max-h-[min(75svh,48rem)]`, with a fallback link to the MP4.
5. **Existing client-only patterns:** `AutoPlayVideo` uses `useOn("qvisible")` and `useTask$` with `isBrowser`, plus `noSerialize` for a disconnect closure. 003 used `sync$` to prevent key scrolling (`diagram-exhibit/diagram-tabs.tsx`) and a Tailwind `noscript:` variant (`@custom-variant noscript (@media (scripting: none))` in `src/theme/theme.css`). Tailwind 4 container queries are used in `diagram-exhibit/diagram-canvas.tsx` (`@container`, `@min-[25rem]:`). There is no `useVisibleTask$` anywhere in `src/`.
6. **Lint:** `eslint-plugin-qwik` 1.20.4 `recommended` sets `qwik/no-use-visible-task: "warn"`. `bun run lint` has no `--max-warnings`, so CI would not fail, but the warning is avoidable. 003 records a developer decision (2026-12-10) that rejected a visible-task enhancement as too complex (`specs/003-diagram-exhibit/research.md`).
7. **Qwik task cleanup (from `core.mjs` 1.20.4):** `task.$destroy$` is created with `noSerialize(...)` (lines ~4203/4259). `cleanupContext` calls `destroyTask` on component removal (~4494). Therefore, **a `useTask$` that ran only during SSR has no cleanup on the client.** A client cleanup exists only when the task ran in the browser. This also affects `AutoPlayVideo`'s `cleanup(() => disconnect.value?.())` for server-rendered instances; this latent gap is outside 004 scope and is noted for the coordinator.
8. **Keys:** `ProjectPage` keys sections by `section.title`, and `ProjectImages` keys by `image.src`. The `[slug]` route component is reused across SPA navigations between projects.
9. **Loader:** `loadProject` spreads the module's `default` and the summary without any field whitelist. The sitemap (`src/routes/sitemap.xml/index.ts`) enumerates `projectSummaries` only. The comment in `src/content/types.ts` says image metadata is plain strings and numbers that "can safely cross the routeLoader$ boundary".
10. **No public fixture route policy:** `specs/003-diagram-exhibit/plan.md` says: "Do not introduce a publicly accessible fixture route." `research.md` gives the reason: it would expand scope and change public behaviour.

## Assumptions (owner unavailable)

- A1. "Pre-enhancement" (AC19) means: (a) before Qwik handler chunks load (resumable, qwikloader present), and (b) with scripting disabled, following the 003 precedent.
- A2. "Not rendered in the stage" for items outside the visible stack is satisfied by server-rendered `display:none` cards. These are removed from layout, focus and the accessibility tree, and lazy images inside them are not fetched. Inactive video cards **never** contain a `<video>` element.
- A3. Playback positions are scoped to one mounted gallery instance. AC17's "returning to same gallery" means returning from the viewer or fullscreen, not after route navigation.
- A4. The initial integration target is `/projects/lease-balance-calculation`. Which items go in its group is a content decision for the coordinator and owner.

---

## Q1 — Deterministic initial HTML with reserved stage height

**Recommendation: CSS-first geometry with no JS in the height path.** The server emits unitless numbers derived only from props. CSS turns them into lengths using container query units. Client code never sets the stage height.

1. **Wrapper:** `<figure class="@container w-full min-w-0">`. Tailwind's `@container` sets `container-type: inline-size`, following the `diagram-canvas.tsx` precedent. Do **not** make the stage itself a container, or `cqi` inside the cards would resolve against the stage.
2. **Stage height:** set an inline `--stage-h` custom property on the stage, with `height: var(--stage-h)` and `position: relative`. A pure function `galleryGeometry(items, options)` returns the numbers. Recommended shape:
   `--stage-h: min(<maxPx>px, 75svh, calc(100cqi / <rMax>), max(<minPx>px, calc(100cqi / <stackFactor>)))`
   - `<maxPx>` = `min(maxImageHeight ?? 640, 768)`. 768 is the existing `48rem`; `75svh` comes from `NativeVideo`.
   - `<rMax>` = the largest `w/h` across **all** items. This guarantees that any item can be active and remain uncropped at that height, so **selection never changes height**.
   - `<stackFactor>` = the stack width in units of H for the default visible count, using the outline's formula `(A+B)/2 − overlap·min(A,B)` with the worst-case ratios. For three equal portrait items this is ≈ 2.17·r.
   - `<minPx>` = the readable floor below which the layout drops neighbours rather than shrinking further.
   - All inputs are props. Numbers are emitted rounded, for example to 4 dp, so the output is deterministic and readable. Bun (JSC) and V8 format numbers identically under ECMAScript, and Qwik does not compare server and client strings anyway.
3. **Cards:** each card is `position:absolute; left:50%; top:50%`, with `height: calc(var(--stage-h) * <scale>)` (1, 0.9 or 0.81), `aspect-ratio: w / h`, and `translate: calc(-50% + var(--stage-h) * <offsetUnits>) -50%`. `<offsetUnits>` is the signed centre offset in units of H, computed by the same pure function for each card's position relative to the active item. Use `z-index` by distance. The default layout is therefore exactly positioned in the initial HTML, with no measurement.
4. **Visible-count fallback (5 → 3 → 1) without JS:** the pure function also returns the minimum container width at which each neighbour ring still exposes at least 44px. Map that width **up** to the next bucket in a small literal class table, for example `{360:"hidden @min-[360px]:block", 400:"…", …}`. The class strings must appear literally in source so Tailwind 4 generates them. Hidden rings are `display:none` through CSS, which removes them from focus and the accessibility tree before any JS runs. Use a class, not the `hidden` attribute: 003 found that Tailwind preflight's `[hidden]{display:none!important}` cannot be overridden.
5. **Media inside cards:** `<img width height loading="lazy" decoding="async" sizes="<ceil(maxPx·r)>px">` filling the card with `object-fit: contain`. Video posters are `<img>` elements with the **video's** `width`/`height` aspect. A poster with a different aspect is letterboxed, not stretched.
6. **Selection:** on the client, selection re-renders only the per-card `offsetUnits`, scale, `z-index` and ring classes. Animate with `transition: translate/scale 220ms ease-out` and `motion-reduce:transition-none` (existing pattern). Transforms do not count as layout shifts, and stage height is constant.
7. **If the coordinator rejects bucketed classes:** a `ResizeObserver` (see Q4) may _only_ toggle ring visibility or overlap. It must never set height. CLS stays at zero, at the cost of a brief sliver flash at narrow widths before the observer runs.

**Rationale:** the server cannot know the container width. Container units let CSS resolve the width-dependent part against the real column (AC09's "narrow content column") with zero script. `ImageWrapper` and `NativeVideo` already reserve space with `aspect-ratio`, so this extends an existing pattern.

**Risks:**

- With mixed landscape and portrait items, a large `rMax` makes portrait items small (AC10 accepts reduced count but not variable height). Unit-test representative mixes.
- `cqi` needs Safari 16+ or Chrome 105+. Put a static fallback `height` declaration (for example `min(640px, 75svh)`) before the `var()` declaration.
- `container-type: inline-size` collapses if the wrapper's width depends on its content. Keep it as a block or `w-full` element.
- Unregistered custom properties substitute tokens, so `100cqi` resolves at the card's nearest container. That is the wrapper only if no intermediate element is a container.

**Verification:**

- Unit (Vitest): `galleryGeometry` cases for 1, 2, 3 and 5 items; equal and mixed ratios; first and last positions; peek ≥ 44px at each bucket boundary; height independent of the active index.
- `renderToString`: identical stage style for every `initialIndex`.
- Browser: stage box identical with JS disabled and enabled, and before and after selection, at 320/375/640/900/1200 widths (see Q5).

## Q2 — Pre-enhancement state and the initial active video

**Recommendation: render the full, final interactive markup on the server. Handlers resume on the first interaction, as in the 003 decision, with no enhancement flag or browser-only branch.**

**Visible and operable before handler chunks load:**

- Title, device label, and the count as a plain string `"1 / N"` (no `toLocaleString`).
- An empty polite live region. Announce only on client selection, so the server-rendered text is not announced on load.
- Previous and next `<button type="button">`. Previous has `disabled` at index 0.
- Indicator buttons with `aria-label="Show screen k: <label>"` and `aria-current` on the active one.
- Neighbour previews as `<button>` elements whose accessible name gives the item and its media type. Poster or preview `alt=""`. No video inside a button.
- The active item's caption.

**Active image:** reuse the `ImageWrapper` link semantics, `<a href={fullSrc} aria-haspopup="dialog" preventdefault:click onClick$>`. Without scripting this is a working link to the full-size asset, because qwikloader applies `preventdefault:click`. With scripting, it opens the existing `ImageViewer`.

**Active video (initial):** server-render a native `<video key={id} controls playsinline poster src preload="none" aria-label aria-describedby>` with the existing MP4 fallback link inside.

- Native controls play with **zero** app JS, which makes this the most robust pre-enhancement state.
- `preload="none"` matches `media-player.tsx` and makes no video request on page load. The gallery sits deep in a case-study section, and a page load is not user intent.
- When a video is **promoted on the client** (an explicit selection, which is intent), mount it with `preload="metadata"` per outline §4.1 so the saved time can be restored when metadata arrives.

This fits the outline. For the initial item there is no saved time to restore, so "loading → paused" degenerates to "poster shown, paused" until the user presses play. AC08 constrains only inactive videos. **Record this as a deliberate coordinator decision.** If the literal `metadata` preload is chosen for the initial item instead, add a browser check that bounds the request to a single Range fetch and accept the per-view cost.

**Without scripting:** follow the 003 `noscript:` precedent.

- `noscript:hidden` on the navigation, indicators and live region.
- Show every item's card in normal flow, stacked vertically and un-positioned, as `noscript:static noscript:block`. Each card has its title and caption.
- Images link to `fullSrc`. Inactive video cards render as a poster inside `<a href={src}>` ("Open the MP4"). They contain **no** `<video>`, so AC08 holds even without JS.
- The stage's fixed height becomes `noscript:h-auto`.

**Rationale:** this matches `exhibit.tsx`/`tab-panel.tsx` (one render path, all content present, CSS-driven fallback) and the developer's rejection of enhancement states in 003.

**Risks:**

- Clicks before the handler chunk arrives are queued by qwikloader, so they are not lost. If chunks fail entirely, the buttons are inert; 003 accepted the same trade-off.
- Arrow-key `preventDefault` needs `sync$`, because lazy handlers run too late. Copy `diagram-tabs.tsx`, honour Alt/Ctrl/Meta, and attach only to the navigation group, never to the stage containing the player, so native player keys are unaffected (AC11).
- Browsers without `scripting` media support get no no-JS fallback (accepted in 003).

**Verification:**

- HTTP raw body (no JS): exactly one `<video` inside the gallery, and only if the active item is a video; no inactive item's MP4 URL in any `src=` attribute in the gallery markup. It may appear in the `qwik/json` script; that is not a request.
- Browser with `javaScriptEnabled:false` (pattern from `diagram-exhibit.pw.ts:60`): all items visible in order, navigation absent, no `.mp4` requests.
- Browser with JS: zero `.mp4` requests until play or promotion, filtered on each inactive item's `src` path.
- First click on a neighbour activates it and the height is unchanged.

## Q3 — Serialisation

**Recommendation:**

| Value                                                               | Holder                                                                                            | Serialised?                                                                              |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Active index (or active ID)                                         | `useSignal<number>` in the gallery                                                                | Yes; primitive                                                                           |
| Selection generation                                                | `useSignal<number>`                                                                               | Yes; primitive                                                                           |
| Playback positions                                                  | `useSignal<Record<string, number>>`, replaced (not mutated) on write; plain object, **not `Map`** | Yes, but it is always `{}` at SSR. Qwik 1 never re-serialises on the client.             |
| Player status (`idle/loading/ready/error`) and error item ID        | signals with string literals                                                                      | Yes                                                                                      |
| `<video>` element                                                   | `ref={useSignal<HTMLVideoElement>()}`, as `media-player.tsx` does                                 | Element refs inside the container are serialisable by reference; acceptable and existing |
| `ResizeObserver`, listener-disposer closures, any `AbortController` | `useSignal<NoSerialize<…>>` with `noSerialize(...)` (pattern from `AutoPlayVideo`)                | No                                                                                       |
| Item data needed to mount a promoted player                         | minimal plain objects: `id, title, src, poster, width, height, caption, label`                    | Yes; strings and numbers only                                                            |

- **Passing `ProjectImage`/`ProjectMedia` through props is safe.** They are plain strings, numbers and booleans by design (`types.ts` comment, `?as=img` imports, `?url` MP4s). Never add functions, class instances, `Date` or `Map` to the content types. The Qwik serialiser would throw at SSR, returning a 500 for the page, or the values would be rejected from `q-data.json`.
- **Keep the serialised surface small, following the 003 pattern ("resuming the tabs does not serialise the diagram data").** Server-render all preview cards (Q1/Q2) so selection only flips classes and variables. Only the **promoted video player** needs item data on the client. Normalise once with a pure adapter (`toGalleryItems(group)`) in the parent render. Pass the gallery only its group, never the section or project. Drop fields the gallery must ignore, for example `autoPlay` and `loop`: the outline forbids autoplay.
- **Never use module-level mutable state for playback positions or selection.** The Bun process serves all requests, so it would leak between visitors and it is not session-local.
- **IDs:** derive DOM IDs from `useId()` plus the index, as in 003 (`diagram-exhibit/ids.ts`). Use item `id` only for keys and the positions record.

**Risks:**

- Building normalised copies duplicates strings in `qwik/json`: a few hundred bytes per item, which is negligible for ≤ 10 items.
- Passing whole `Project`/`ProjectSection` objects into a client-re-rendered component would serialise unrelated copy.

**Verification:**

- HTTP layer: measure the `<script type="qwik/json">` byte length on the built lease page before and after. Expect growth of about the item count × the minimal fields. Assert that no section paragraphs appear inside it if they did not before.
- Unit: the adapter output is `structuredClone`-able and has no extra keys.

## Q4 — Client-only work and cleanup

**Recommendation:**

1. **Selection and switching run inside the click and key handlers themselves.** These are always client-side. In order: read the outgoing `video.currentTime` (if finite and > 0, unless a load is still pending, in which case keep the pending saved value), `pause()`, save by ID, then release with `removeAttribute("src"); load()`. Next, bump the generation and set the active index. The incoming player is a keyed `<video key={id}>`, so Qwik creates a fresh element rather than patching `src` on a reused one. Its `onLoadedMetadata$` checks `generation`/ID before restoring the clamped time, and it never calls `play()`. No task is needed for switching.
2. **Unmount and navigation cleanup must be registered on the client.** Fact 7 means a server-run `useTask$` cleanup is absent on the client. Use a client-reached task: `useTask$(({ track, cleanup }) => { track(() => playerActivated.value); if (!isBrowser) return; cleanup(() => releaseActivePlayer()); })`. Set `playerActivated` in `onPlay$` and in the selection handler, which are the only ways playback can start. The task therefore re-runs in the browser exactly when a player could be producing audio, and Qwik's `cleanupContext` invokes it on component removal, including Qwik City SPA navigation and AC20 data changes.
   - Backstop: the HTML spec runs the media element's internal pause steps when it is removed from a document, so removal alone stops audio in conforming browsers. Do not rely on it alone.
3. **Remount on project change:** key the gallery `key={`${project.slug}:${group.id}`}` (or the section key equivalent). Otherwise an SPA navigation between two projects with the same section title could reuse the instance and its player (fact 8).
4. **Measurement:** with the Q1 CSS plan, none is needed. If the coordinator chooses the `ResizeObserver` fallback:
   - Attach it in `useOn("qvisible", …)` on the wrapper, following the existing `AutoPlayVideo` pattern.
   - Store the observer `noSerialize`d.
   - Register `disconnect` through the same client-reached-task technique by setting a signal in the `qvisible` handler.
   - Avoid `useVisibleTask$`: lint warns, there is no existing use, and 003 rejected it. Do not use `useTask$` + `isBrowser` alone for first-load work, because it does not run in the browser for server-rendered instances unless something it tracks changes.
5. **Image viewer:** reuse `ImageViewer` as is. It is image-only. For video, the native fullscreen control is sufficient (outline §4.3). Do not add a video viewer.

**Risks:**

- Video `play`/`error` events do not bubble. `media-player.tsx` already relies on Qwik's lazy handlers for `onPlay$`/`onError$`, and the existing media e2e tests exercise them, so the pattern is proven in this repository.
- Re-entrant rapid selection: the generation guard plus keyed elements prevent stale seeks. A `play()` rejection is not possible because the gallery never calls `play()`.

**Verification:** browser (Playwright, built server).

- Start playback, then select another item: the old element is gone or paused, no `src`, one `<video>` exists, and the incoming item stays paused.
- Return: `currentTime` within ±1 s.
- Hold an `ElementHandle` to the playing video, perform an SPA navigation through a header link (Qwik City `Link`), then `handle.evaluate(v => ({ paused: v.paused, connected: v.isConnected }))` returns `{ paused: true, connected: false }`.
- Capture `pageerror` throughout.

## Q5 — Resume/hydration and CLS checks on the built server

Qwik resumes rather than hydrates. The production build strips dev-mode diagnostics, so "no warnings" means **no console errors or warnings, no `pageerror`, and no failed chunk requests** in production. Proposed Playwright checks, all against the existing `webServer` (4177, `build.docker`), use `./support/test` so the analytics stub stays active.

1. **Raw response (HTTP layer, before JS):** `request.get("/projects/lease-balance-calculation")`.
   - Status 200; `cache-control` is unchanged (`public, max-age=5, stale-while-revalidate=3600`).
   - The body contains the gallery `<figure>` with its accessible name, `--stage-h` and the `@container` class, the count `1 / N`, neighbour buttons, at most one `<video` with `preload="none"`, and no inactive MP4 `src=` attributes.
   - Also `curl -sS --compressed -D-` against the built server for the gzip path.
2. **Console and resume:** `page.on("console")` (type `error`/`warning`), `page.on("pageerror")`, and `page.on("requestfailed")` for `/build/` chunks. Assert all are empty after first interaction and navigation.
3. **CLS:** `context.addInitScript` installs `new PerformanceObserver(list => …).observe({ type: "layout-shift", buffered: true })`. Collect entries with `!hadRecentInput` and their `sources[].node`. Scroll the gallery into view, wait for every gallery `img` to `decode()`, then click a neighbour, use Next, and select a video. Assert that no shift source is inside or after the gallery figure (`figure.contains(node)` or `compareDocumentPosition`), and that the total is 0 for gallery-caused entries.
4. **Geometry stability:** record the stage `boundingBox().height`:
   - (a) with `javaScriptEnabled:false`, with the noscript fallback disabled for the comparison, or by comparing the `--stage-h` computed value instead;
   - (b) at `domcontentloaded`, before images load;
   - (c) after images are decoded and `networkidle`;
   - (d) after each selection.
     Assert (b) = (c) = (d), and that (a) equals the computed `--stage-h`. Repeat at 320, 375, 640, 900 and 1200 widths. Reuse `pageOverflow` from `diagram-exhibit.pw.ts` and assert it is 0.
5. **Network (AC08):** `page.on("request")` collects URLs ending in each inactive item's MP4 path. The count is 0 through load, scroll and selection of images. Poster requests are allowed.
6. **Lifecycle:** the Q4 checks (switch, return, rapid clicks, SPA navigation).

**Risk:** CLS sources are attributed coarsely (nearest shifted element). Combining the attribution check with the box equality in step 4 makes the claim robust. Real Safari is not in `playwright.config.ts`, which runs Chromium only. Record WebKit and iOS checks as manual and owner-run, or as a coordinator decision to add a project.

## Q6 — Opt-in data path and the test-only route question

**Recommendation:** add one optional field, for example `ProjectSection.gallery?: StackedGalleryGroup`, with `{ id, title, deviceLabel?, items: ReadonlyArray<{ kind: "image"; image: ProjectImage } | { kind: "video"; video: ProjectMedia }> }`. It holds references to existing image imports and `projectVideos` entries. `section.tsx` renders it at a fixed point in display order. Items moved into the group are **removed** from that section's `images`/`videos`, not duplicated, so non-opted-in rendering is unchanged (AC18).

| Area                                 | Effect                                                                                                                                                                                                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/loader.ts`              | None. It spreads module data without a field whitelist.                                                                                                                                                                                                                            |
| Sitemap (`src/routes/sitemap.xml/*`) | None. It enumerates `projectSummaries` only.                                                                                                                                                                                                                                       |
| SEO head (`createSeoHead`)           | None.                                                                                                                                                                                                                                                                              |
| HTTP cache policy                    | None. The output is not personalised and has no cookies or request-scoped data, so the shared `public, max-age=5, swr=3600` remains correct. Do not add route-level `cacheControl`.                                                                                                |
| Streaming and status                 | None. The gallery has no async work, so `renderToStream` ordering and status are unchanged.                                                                                                                                                                                        |
| Serialised payload                   | `q-data.json` (SPA navigation) carries the whole loader value, so the field adds roughly the group's bytes. Qwik's serialiser dedupes identical object references, so referencing the same import objects costs little. Avoid duplicates; measure as in Q3.                        |
| Validation                           | Unique IDs, positive dimensions, non-empty `src` and `poster`. Validate in a Vitest test over all `src/content/projects/*.ts` modules, plus a defensive drop or clamp in the adapter (003 `validate.ts` precedent). Do not throw in render: that becomes an HTTP 500 for the page. |

**Test-only route: recommend none.**

- Any `src/routes/**` file ships in the production server bundle. The Bun `fetch` sends every non-asset path to the Qwik City router, and the page would inherit the public cache header.
- 003 explicitly ruled out a "publicly accessible fixture route" (`specs/003-diagram-exhibit/plan.md`).
- The sitemap would not list such a route, but it would still be reachable and indexable.
- Instead, use Vitest `createDOM`/`renderToString` for 0/1/2/3/5 items and mixed or edge data (including two instances), and Playwright on the real lease page for SSR, network, CLS and lifecycle.

**Coverage gap to escalate:** AC07 (rapid video↔video) and AC02 (5+ mixed items) need a real page with ≥ 2 videos and ≥ 5 items. The lease page currently renders neither lease video. The manifest has `autodash-lease-workflow-mobile` and a desktop lease video, but the outline forbids indiscriminate merging. If the developer prefers a fixture page, the minimum safe shape is:

- a build-time flag (non-`PUBLIC_` and absent from release builds) whose `onRequest` returns 404 by default;
- `X-Robots-Tag: noindex` and `Cache-Control: no-store`;
- an HTTP test proving 404 in the default build.

That is a developer decision, not an SSR default.

## Ownership and handoffs

- **SSR-owned (when implemented):** the initial HTML contract (Q1/Q2 markup), unchanged page headers, and serialised payload size.
- **Frontend:** component state, focus transfer, `sync$` keys, live region and noscript styling.
- **Content:** group composition for the lease page.
- **Coordinator decisions requested:**
  - D1: `preload="none"` for the initial server-rendered active video.
  - D2: bucketed container-query classes versus a `ResizeObserver` fallback.
  - D3: content for the ≥ 2-video, ≥ 5-item browser cases, or an approved gated fixture.
  - D4: WebKit coverage.
- **Out-of-scope observation:** fact 7 implies the existing `AutoPlayVideo` cleanup does not run on SPA unmount for server-rendered instances. Element removal still pauses playback per the HTML spec. Log it separately; do not fix it under 004.
