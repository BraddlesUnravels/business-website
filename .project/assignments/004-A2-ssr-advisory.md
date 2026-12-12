# Brief 004-A2 — SSR advisory (stacked media gallery)

**Owner:** SSR Specialist • **Type:** read-only advisory; do not edit source, tests or `specs/` • **Base:** `88e6de7` on `feat/004-stacked-media-gallery`
**Read first:** `.project/assignments/004-context.md`, then the outline in `specs/004-stacked-media-gallery/references/`, then `src/routes/projects/[slug]/index.tsx`, `src/components/ui/project-page/*`, `src/components/ui/media-player.tsx`, `src/components/ui/image-wrapper.tsx`, `src/content/loader.ts`.
**Work record (yours only):** `.project/work-records/004-A2-ssr-specialist.md`

## Outcome

Concrete, defensible recommendations, grounded in the actual code and Qwik 1.20 resumability, with risks and the verification layer that proves each. Smallest complete approach; no new dependencies.

## Questions

1. **Deterministic initial HTML:** What should the server render for the gallery so the stage height is reserved before JS and before media load, without knowing the container width? (E.g. CSS `aspect-ratio`/`container-type: inline-size` + container query units, with the active item's dimensions.) How do we avoid layout shift when client measurement then positions neighbours?
2. **Pre-enhancement state (AC19):** With Qwik resumability, handlers load on interaction. What is visible and operable before any JS executes — e.g. active item visible, neighbour previews as buttons, image link to `fullSrc`? Should a video in the initial active slot be server-rendered as a `<video preload="metadata">` (network on load) or as a poster with player mounted on first visible/interaction? Reconcile with the outline's "only inactive videos must make no source requests" (AC08) and its "initial active video follows the same loading-to-paused path".
3. **Serialisation:** What state may be serialised (active ID, generation, playback-time record) vs `noSerialize` (HTMLVideoElement, ResizeObserver). Any risk passing `ProjectImage`/`ProjectMedia` objects from `routeLoader$` data through the gallery props?
4. **Client-only work:** Where to run measurement and lifecycle (`useVisibleTask$` vs `useTask$` + `isBrowser` vs `useOn('qvisible')`), consistent with the existing code and lint rules (check `eslint.config.js` for `qwik/no-use-visible-task`). Cleanup on unmount/navigation (SPA link navigation in Qwik City) to guarantee no audio continues.
5. **Hydration/consistency checks:** How to test no hydration/resume warnings and no CLS in Playwright on the built server (e.g. console capture, `PerformanceObserver('layout-shift')`, comparing stage bounding box before/after `networkidle`).
6. **Opt-in data path:** If a new optional `ProjectSection` field is added, does it affect `src/content/loader.ts`, the sitemap, or any SSR caching/serialised loader payload size? Any concerns about a test-only route (production isolation, sitemap, build).

Stop when the work record answers all six questions; return a summary of ≤ 350 words with the record path.
