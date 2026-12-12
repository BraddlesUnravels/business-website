# Research: Stacked media gallery

**Status**: Owner-approved on 2026-12-12. Coordinator decisions on specialist
advice are ratified. Full rationale, sources and
reversibility live in the
[decision log](../../.project/work-records/004-coordinator-decisions.md)
(IDs D04–D23); advice in `.project/work-records/004-A1-frontend-specialist.md`
and `004-A2-ssr-specialist.md`. This file summarises each decision and the
alternatives rejected; it does not restate requirements (see [spec.md](spec.md)).

## Verified baseline

| Fact                                                                                                                                                      | Source                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Portrait screenshots render 32rem tall (`width: min(100%, (w/h)·32rem)`)                                                                                  | `src/components/ui/image-wrapper.tsx:29`                                |
| Videos: `preload="none"`, `controls`, `playsInline`, `key={src}`, max height `min(75svh,48rem)`; autoplay variant forces muted 2× playback                | `src/components/ui/media-player.tsx`, `src/lib/media-autoplay.ts`       |
| `ImageViewer` is image-only (`@qwik-ui/headless` Modal)                                                                                                   | `src/components/ui/app-modal/image-viewer.tsx`                          |
| Section render order: paragraphs, bullets, subsections, images, videos, additional videos                                                                 | `src/components/ui/project-page/section.tsx`                            |
| Case-study main column ≈280px (320 viewport), 335 (375), 576 (640), 836 (900), 640 (1024), ≈516 (1200)                                                    | `container.tsx:17`, `project-page.tsx:18` (A1 F3)                       |
| Container queries (`@container`, `@min-[…]:`) and a `noscript:` variant (`@media (scripting: none)`) already exist                                        | `diagram-exhibit/diagram-canvas.tsx:73`, `src/theme/theme.css:2`        |
| `qwik/no-use-visible-task` warns; no `useVisibleTask$` in `src/`; client attach uses `useOn("qvisible")`                                                  | `eslint.config.js`, `media-player.tsx`                                  |
| Qwik 1.20.4 creates task cleanups with `noSerialize`; a task run only on the server has no client cleanup                                                 | `node_modules/@builder.io/qwik/dist/core.mjs` (A2 fact 7)               |
| Lease mobile recording is published on `/projects/autodash`; not rendered on the lease-balance page; H.264, no audio; declared 780×1736, encoded 780×1686 | `src/content/projects/autodash.ts:92`, `project-media.ts:76-89` (A1 F7) |
| Lease mobile screenshot 400×850, imported `?w=240;400`                                                                                                    | `lease-balance-calculation.ts:3`                                        |
| Playwright runs a Chromium project only against the production Bun build on port 4177; CI installs Chromium only                                          | `playwright.config.ts`, `.github/workflows/ci.yml`                      |
| Qwik City accepts a custom `routesDir`                                                                                                                    | `@builder.io/qwik-city/lib/vite/index.d.ts:84`                          |
| 003 forbade a publicly accessible fixture route and rejected `useVisibleTask$` enhancement                                                                | `specs/003-diagram-exhibit/plan.md`, `research.md`                      |

## Layout

### Stage height and fit (D04, D05, D21)

- **Decision**: Pure geometry computed during render from declared item
  dimensions only; CSS container-query units resolve it against the actual
  gallery width. Stage height `min(32rem, 75svh, width-derived limit)`,
  constant per gallery and width. Overlap grows before size shrinks;
  neighbours shown only while peeks ≥ 44px and the item in front keeps ≥ 75%
  of its solo width, using a per-gallery threshold mapped up to a literal
  container-width class. Formulas are in [data-model.md](data-model.md#geometry).
- **Rationale**: Identical server and client output, no measurement, no
  layout shift, works before scripts load and in narrow columns; matches the
  site's existing media height and the outline's own "existing height if
  smaller" rule; portrait readability preserved in mixed galleries.
- **Alternatives**: `ResizeObserver` measurement (first paint wrong, needs
  eager script, lint-warned; rejected). Outline's fixed 640px (taller than
  any existing media; rejected). A2's widest-ratio height (≈200px stage for a
  portrait/landscape mix at 375px; rejected). Viewport breakpoints (wrong in
  narrow columns; outline itself subordinates them).

### Visible count (D06)

- **Decision**: Maximum three visible; no `maxVisible: 5`; layout values are
  internal constants with no author props.
- **Rationale**: No column reaches 900px; no content has five related assets;
  each prop adds validation and tests for no caller (constitution IV/V).
- **Alternatives**: Ship 5-item ring (unreachable code path); expose outline
  props (speculative configuration).

## Media lifecycle

### Player ownership (D09, D19)

- **Decision**: A gallery-owned active-video player; `MediaPlayer` unchanged.
  Switching (save position, pause, detach source, release, bump generation,
  select) runs inside selection handlers. Unmount cleanup is registered by a
  task that re-runs in the browser when playback becomes possible; the
  gallery is keyed by `slug:groupId`.
- **Rationale**: `MediaPlayer`'s figure/caption/autoplay contract conflicts
  with the gallery and is used on every page (regression risk). Handlers are
  always client-side; server-only task cleanups do not exist on the client.
- **Alternatives**: Extend `MediaPlayer` with restore hooks (widens AC18
  risk); rely on element removal alone to stop audio (backstop only).

### Preload (D08)

- **Decision**: Initial server-rendered active video `preload="none"`; a
  visitor-promoted video `preload="metadata"`.
- **Rationale**: Page load is not intent and follows the site convention;
  selection is intent and metadata is needed to restore position.
- **Alternatives**: Outline's `metadata` for every active video (network on
  every page view); `none` always (A1; restore must then wait for play).

### Full-size viewing (D10)

- **Decision**: Existing `ImageViewer` for images; native fullscreen for
  video (same element).
- **Alternatives**: New video modal (scope growth; two-player risk).

## Server rendering and no-script state (D12)

- **Decision**: Server renders final markup with every item present: item in
  front, neighbours as buttons, further items hidden by CSS, inactive videos
  as poster images only, empty live region, count "1 / N". Without
  scripting (`noscript:` variant) all items stack vertically with captions;
  images link to full size and videos to their file.
- **Rationale**: 003 precedent (one render path, CSS fallback); outline
  "no player/stream/decoder" holds because hidden videos have no `<video>`.
- **Alternatives**: Render only active ±1 (no-JS fallback impossible);
  enhancement flag (rejected in 003).

## Accessibility (D11, D20)

- **Decision**: Labelled `<figure>`; buttons for previews and indicators with
  `aria-current`; end controls `aria-disabled` (focus never lost); persistent
  active-item container receives focus when its preview button disappears;
  finite arrow keys via `sync$` on navigation only; polite live region empty
  at load.
- **Alternatives**: `aria-roledescription="carousel"` and slide groups
  (verbose, no benefit when one item is presented); `disabled` (drops focus);
  reuse `diagram-tabs` `keyTarget` (wraps).

## Data and authoring (D13, D14)

- **Decision**: Optional `ProjectSection.gallery` with `kind`-discriminated
  item wrappers referencing existing `ProjectImage` objects and
  `projectVideos` entries; grouped items removed from that section's
  `images`/`videos`. Validation: content test across all project modules plus
  runtime omission of invalid items.
- **Alternatives**: Merge all `images`/`videos` automatically (outline
  forbids); project-level galleries (no caller); throw on invalid data (page
  500); add `tracks`/`transcript` now (no producer).

## Integration (D15)

- **Decision**: Lease-balance "The result" two-item gallery (existing mobile
  screenshot + existing mobile recording); owner ratifies placement before
  publication.
- **Alternatives**: AutoDash "How I built it" (has only the recording);
  adding unused lease-adjacent screenshots (new evidence, editorial review
  needed); no integration (outline §9 requires a demonstration).

## Verification infrastructure (D16–D18, D22)

- **Decision**: Fixture routes under `test/fixtures/gallery-routes/` served by
  a separate Vite SSR dev server (`routesDir` override, own port) for cases no
  real page has; production config untouched; isolation proven by a 404 on the
  production server and absence of a fixture marker from build output.
  Time-boxed spike first; fallback recorded. Synthetic portrait H.264 clip
  with ~1s keyframes. WebKit Playwright project enabled by an environment
  variable set only in `ci.yml`; Linux WebKit skips H.264 playback tests with
  an explicit reason; macOS WebKit and real Safari/iOS runs recorded manually.
- **Rationale**: Real layout, media pipeline and focus are needed (Vitest DOM
  lacks them); 003's "no public fixture route" is preserved structurally;
  release workflow unchanged (D22).
- **Alternatives**: Env-gated route in `src/routes` (ships in production);
  Vitest-only (no media/layout evidence); WebKit in every workflow (touches
  release workflow; Linux codec gap remains).

## Documentation (D23)

- **Decision**: Document opt-in authoring in the existing
  `.github/skills/project-media/SKILL.md` workflow and the
  [UI contract](contracts/gallery-ui.md); no new docs tree.
- **Alternatives**: Recreate missing `docs/media.md` (out of scope, O4).
