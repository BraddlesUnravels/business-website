# 004 — Shared planning context (coordinator)

**Feature dir:** `specs/004-stacked-media-gallery/` • **Branch:** `feat/004-stacked-media-gallery` • **Base:** `88e6de7`
**Source outline (authoritative input, not owner-approved requirements):** `specs/004-stacked-media-gallery/references/stacked-media-gallery-outline-v1.1.md` (SHA-256 `94c03abde2f3c7a9702e5788a5a054068140c6e4cdda95a728f950a891e39530`).
**Governance:** `.specify/memory/constitution.md`, `docs/governance/project-level-decisions.md`, `docs/governance/development-standards.md` and `docs/governance/standards/{ui-and-state,typescript,optional-values,readability,testing}/STANDARD.md`.

## Owner situation

The owner is unavailable and has directed the coordinator to produce a complete specification set (spec, plan, tasks, quickstart, references, acceptance criteria) without asking questions. Specialists advise; the coordinator records decisions. **No source code is to be changed in this assignment.**

## Verified repository facts (coordinator inspection)

- Stack: Qwik/Qwik City 1.20.4, TypeScript 6, Tailwind 4 (`@tailwindcss/vite`), Bun 1.4.5, Vitest 5, Playwright 1.65 (Chromium project only in `playwright.config.ts`; webServer builds `build.docker` and serves on 4177). `@qwik-ui/headless` provides `Modal`.
- `src/content/types.ts`: `OptimizedImage {src, srcset?, w, h}`; `ProjectImage = OptimizedImage & {alt, caption, fullSrc?, tone?: "dark"|"diagram"}`; `ProjectMedia {id, title, label, src (single MP4), poster, width, height, seconds, caption, loop?, autoPlay?}` — no `tracks`/`transcript`/multiple sources. `ProjectSection {title, paragraphs?, bullets?, subsections?, images?, videos?, additionalVideos?}`; `Project.images?`, `Project.videos?: ProjectMedia | ProjectMedia[]`.
- `src/content/project-media.ts`: `projectVideos` manifest (`satisfies Record<string, ProjectMedia>`) and `projectMedia` per-slug lists.
- `src/components/ui/project-page/section.tsx` renders, in order: paragraphs, bullets, subsections, `<ProjectImages images>` (grid of `ImageWrapper`), `<ProjectMediaList videos>`, `<details>` of `additionalVideos`.
- `ImageWrapper` (`image-wrapper.tsx`): `<figure>`, `<a href=fullSrc aria-haspopup=dialog preventdefault:click>` around lazy `<img>` sized `width: min(100%, (w/h)*32rem)` (≈512px tall max), figcaption + "View full size" button; `ImageViewer` (`app-modal/image-viewer.tsx`) is an `@qwik-ui/headless` Modal taking `show: Signal<boolean>` and `image: ProjectImage`. **Image-only; no video viewer exists.**
- `MediaPlayer` (`media-player.tsx`): `<figure>` with native `<video key=src src poster controls playsInline preload="none" …>` max-height `min(75svh,48rem)`, caption, error message with direct MP4 link; optional autoplay via `connectMediaAutoplay` (`src/lib/media-autoplay.ts`). Single `src`; tracks typed but `ProjectMedia` lacks them. No time save/restore.
- Lease-balance project (`src/content/projects/lease-balance-calculation.ts`): header `images` = desktop screenshot; "The result" section `images` = one mobile screenshot (`Lease_Detail_Page_Mobile(redacted).png`, `?w=240;400`). The manifest has `autodash-lease-workflow-mobile` (780×1736 MP4 + poster, caption "Inspect the lease balance and budget breakdown on mobile. Synthetic demo data.") and the project's `projectMedia` list, but **the lease project module does not render either lease video**. Other mobile screenshots exist under `src/media/autodash/imgs/` (Home, Bank account, Contact, FAQs, Lease docs, Reimbursement) but are not used by the lease project.
- Tests: `test/components/ui/*.test.tsx` (Vitest + `@builder.io/qwik/testing` `createDOM`, `renderToString`), `playwright/*.pw.ts` (e.g. `media.pw.ts`, `projects.pw.ts`, `diagram-exhibit.pw.ts`). `test/fixtures/media-speed.tsx` is a fixture component not mounted by any route. No test-only route exists. `docs/media.md` and `docs/testing.md` referenced by skills are **absent**.
- Scripts: `bun run test.unit`, `bun run test.e2e`, `bun run ci` (fmt.check, lint, build.types, build, test.all, then `rm -rf dist`).
