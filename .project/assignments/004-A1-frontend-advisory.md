# Brief 004-A1 — Frontend advisory (stacked media gallery)

**Owner:** Frontend Specialist • **Type:** read-only advisory; do not edit source, tests or `specs/` • **Base:** `88e6de7` on `feat/004-stacked-media-gallery`
**Read first:** `.project/assignments/004-context.md`, then the outline in `specs/004-stacked-media-gallery/references/`, then the source files it names.
**Work record (yours only):** `.project/work-records/004-A1-frontend-specialist.md`

## Outcome

A concrete, defensible recommendation for each question below, grounded in the actual repository code, with rationale, risks and the verification layer (Vitest unit / Vitest DOM / Playwright) that proves it. Where the outline conflicts with the repository or governance, say which should win and why. Keep within the outline's non-goals; prefer the smallest complete approach and existing patterns.

## Questions

1. **Layout fit:** Pure layout function (inputs: container width, item aspect ratios, active index, maxVisible, overlap, scale, maxHeight) vs CSS-only. Recommend the computation, where it runs, how container width is obtained (ResizeObserver vs CSS container queries), and how the 44px peek / 5→3→1 reduction is decided. Should second-neighbour scale be 0.81 (0.9²) as in the outline? Reconcile the outline's 640px default with the existing 32rem image basis and `min(75svh,48rem)` video basis.
2. **Video player:** Extend `MediaPlayer` or add a gallery-owned active player? How to implement save/restore of `currentTime` keyed by item ID, generation guard for stale `loadedmetadata`, `preload="metadata"` for active only, teardown on deselect/unmount (pause, `removeAttribute('src')`, `load()`), and ignoring `autoPlay`/`loop` from manifest entries inside the gallery.
3. **Full-size viewing:** Reuse `ImageViewer` for images. For video, no viewer exists — confirm native fullscreen is sufficient and what is testable.
4. **Accessibility/interaction:** semantics (figure vs `role="group"` + `aria-roledescription`?), live region text, indicator labels and `aria-current`, focus transfer when a promoted preview button unmounts, arrow-key scope, prefers-reduced-motion. Recommend whether swipe is in or deferred.
5. **Data contract:** smallest opt-in authoring shape in `src/content/types.ts` (e.g. `ProjectSection.gallery?`) that references existing `ProjectImage` and `projectVideos` entries without duplicating assets; whether to add `tracks`/`transcript` to `ProjectMedia` now (no assets exist) or leave optional; how to validate (unique ids, positive dims, non-empty sources, poster required) at build/test time.
6. **`maxVisible: 5`:** include in v1 or defer? Justify.
7. **Integration and browser evidence:** Which real page should opt in first without fabricating evidence or changing approved copy? (Candidate: lease-balance "The result" — existing mobile screenshot + existing `autodash-lease-workflow-mobile` recording = 2 items.) How should 3-, 5-, mixed-, landscape-, error- and one/empty-item cases be exercised in a real browser if no page has them (e.g. a test-only route excluded from production, a Vitest DOM harness, or another mechanism)? Recommend one and state its production-isolation guarantee.
8. **Cross-browser:** Playwright currently runs Chromium only. Recommend whether to add a WebKit project for the gallery spec only, and the cost.

Stop when the work record contains answers to all eight questions; return a summary of ≤ 400 words with the record path.
