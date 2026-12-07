# Implementation Plan: Business website homepage

**Feature:** `001-business-homepage` | **Date:** 5 December 2026  
**Status:** Owner-approved 5 December 2026 for local implementation only  
**Inputs:** [Specification](spec.md), [approved copy](references/business-homepage-content.md), [visual specification](references/business-project-visual-spec.md), [wireframes](references/business-homepage-wireframes.html)  
**Execution:** [Tasks](tasks.md) · [Verification](quickstart.md)

**Approval scope:** Implement `001-business-homepage` locally against this
specification, plan and task list. This does not authorise a push, merge,
publication, release, infrastructure, DNS, permission changes or work outside
the feature scope.

## Summary

Replace the employer-oriented homepage composition with H01–H08 using existing
Qwik UI, the existing design system and typed static homepage content. Reuse
project rendering and evidence routes. Enable direct contact, minimally align
shared navigation and homepage metadata, and verify the result locally against
the approved source. Do not change historical project claims or release targets.

## Technical context

| Item        | Decision / inspected baseline                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| Repository  | `BraddlesUnravels/business-website`; inspect local branch, origin and current HEAD before editing.              |
| Framework   | Qwik/Qwik City 1.20.4, TypeScript, Tailwind v4 (as pinned in the local manifest).                               |
| Toolchain   | Bun 1.4.5 as pinned in `package.json`; frozen lockfile install.                                                 |
| Storage     | Existing checked-in typed content; no new persistence, service or API.                                          |
| Tests       | Vitest under `test/`; Playwright under `playwright/` against production build.                                  |
| Rendering   | Existing SSR and resumability; static content requires no new client state.                                     |
| Target      | Local review; no release, registry push, DNS or IaC.                                                            |
| Performance | Preserve efficient static rendering; avoid needless client work or asset changes. No invented numerical budget. |

The repository read on 5 December 2026 established the inherited route,
hero, project list import, shared links, config, scripts and docs. It was not a
local checkout or runtime test; check for changes before implementing.
The local Spec Kit setup is now verified against v1.4.8: Copilot skills, shell
scripts and templates are installed. The active feature selector is the
checkout-local `.specify/feature.json`, pointing to this existing directory.
These authored artifacts were retained rather than regenerated. Their
requirements, plan and task content cover the corresponding workflow stages,
though their document structure intentionally differs from the generic
templates. The v1.4.8 `/speckit-analyze` skill requires a successful
`/speckit-tasks` run; these existing tasks predate initialization, so do not
regenerate them just to satisfy that precondition. Use a manual consistency
review unless the owner authorizes regeneration.

## Constitution Check

Read the [constitution](../../.specify/memory/constitution.md) and applicable
[standards](../../docs/governance/development-standards.md). The constitution
was ratified and this plan approved for local implementation on 5 December 2026. All gates below are design-level checks, not proof of an implemented
feature. Re-evaluate after actual local inspection and in the final review.

| Principle                  | Design-level disposition / required evidence                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| I Commercial purpose       | Satisfied in design by FR-001–005, 007, 009–011; verify direct enquiry paths.                                                    |
| II Evidence                | FR-006, 008, 012 preserve source, qualify evidence and prohibit invented claims; verify all copy and evidence links.             |
| III SDD                    | Spec, plan, tasks and acceptance checks provided; resolve newly discovered conflicts before affected implementation.             |
| IV Readability             | Use visible page composition and responsibility-based extraction; inspect diff, avoid new abstractions and dependencies.         |
| V Contracts and ownership  | Typed content, shared contact values and existing catalog ownership; verify no duplicated runtime sources, no unnecessary state. |
| VI UX                      | Native links, responsive/reflow checks and existing design; obtain browser and keyboard evidence.                                |
| VII Security and isolation | Confirm local repo, preserve gate, no production operations. Inherited release target is a separate blocker to deployment.       |
| VIII Verification          | Explicit test tasks, integrated checks, separate review and actual outcomes required.                                            |

No constitutional exception proposed. Public contact confirmation and
provisional H07 review remain open; affected acceptance criteria cannot be
marked as passed without evidence. Unrelated release readiness does not block
the approved local implementation.

## Design and file responsibilities

```mermaid
flowchart LR
    Copy[Approved copy and editorial status] --> Content[Typed homepage content]
    Content --> Page[Homepage route: H01 to H08]
    Catalog[Existing project loader and catalog] --> H05[Existing project list]
    H05 --> Page
    Tech[Existing TechnologyCarousel and verified catalogue] --> H07[Technical credibility]
    H07 --> Page
    Links[Shared contact and navigation config] --> Page
    Links --> Shell[Existing header and footer]
    Page --> SSR[Server-rendered page]
```

| Path                                                               | Action                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/routes/index.tsx`                                             | Compose H01–H08 visibly in display order; retain `main-page-content` and SEO conventions. Replace old homepage approach block with approved process/reasons; preserve meaningful `#approach` compatibility if needed.                                              |
| `src/components/ui/home-page-header.tsx`                           | Reuse hero component, replace copy, incorporate hero actions/proof, make headline fully visible even if animation fails. Retain appropriate design tokens; no mandatory full-height treatment.                                                                     |
| `src/components/ui/view-projects-button.tsx`                       | Inspect and reuse if suitable, avoiding a duplicate standalone CTA.                                                                                                                                                                                                |
| `src/components/ui/project-display/project-list.tsx`               | Existing H05; use unchanged unless a minimal compatibility fix is necessary and authorised. Do not modify its selection semantics.                                                                                                                                 |
| `src/components/ui/technology-carousel.tsx`                        | Required reuse once in H07, under Technologies and expertise; remove its previous hero placement. Preserve the existing verified catalogue, accessible labels, reduced-motion behaviour and relevant tests. No duplicate technology list or replacement chip grid. |
| `src/components/ui/typography.tsx`, `src/theme/`, `src/global.css` | Reuse design tokens and primitives; only narrowly scoped styles if necessary.                                                                                                                                                                                      |
| `src/content/homepage.ts`                                          | Proposed new authoritative runtime typed content module for repeated homepage data and static copy. Adapt filename to local conventions if needed, record actual path.                                                                                             |
| `src/components/ui/homepage/`                                      | Proposed responsibility-based section components for H02–H04 and H06–H08; use simpler inline JSX when extraction adds no value. Actual filenames follow repo patterns.                                                                                             |
| `src/content/catalog.ts`, `src/content/projects/`, existing loader | Read for baseline/links only; no data, metrics, flags or order changes.                                                                                                                                                                                            |
| `src/config/site.ts`, `src/lib/site-link-sets.ts`                  | Centralise verified contact values and align limited shared identity/link configuration. Reuse authoritative existing contact source; avoid duplicate literal contact destinations.                                                                                |
| `src/components/layout/`                                           | Inspect header/footer/mobile/desktop nav; reuse existing structure and behaviour. Remove visible employment-only navigation links only within approved limited alignment.                                                                                          |
| `src/lib/seo.ts`                                                   | Inspect title composition; use existing helper, avoid duplicated name; preserve canonical safety. Do not redesign SEO infrastructure.                                                                                                                              |
| `test/`, `playwright/`                                             | Extend relevant existing suites; propose new `playwright/business-homepage.spec.ts` only if no suitable existing homepage suite. Preserve legitimate existing assertions.                                                                                          |
| Applicable standards under `docs/governance/standards/`            | Update only actual affected conventions if changed. Do not recreate missing inherited guides; report broader stale content separately.                                                                                                                             |

New paths above are proposed, not required independent of codebase context.
Preflight identifies exact affected tests, layout files and baseline behaviour;
record substitutions in the handoff rather than creating needless parallel
components. Do not move existing media or routes.

## Content, layout and link decisions

- Use source sections §1–4, §6, §8 verbatim, with normalised formatting only;
  H07 provisional wording is usable in the local preview. H05 uses actual
  current catalog display. Maintain stable IDs for services/stages/reasons as
  appropriate. No public rendering of editorial metadata or alternative intro.
- Typed static module owns repeated content; use plain arrays/objects and
  explicit types where contracts benefit. Example shapes: service `{ id, title,
description, kind }`, stage `{ id, title, description }`, reason `{ id, title,
description }`. No schema framework, CMS, new loader, dynamic fetch or client
  store needed. Keep contacts in one existing shared configuration owner.
- Keep the existing visual language; allow the hero, CTA layout, section
  spacing and card treatment to adapt. Default wide layouts: two columns for
  services, ordered 3×2 for process, two/three columns for reasons, a full-width technology area/carousel followed by the three remaining evidence blocks;
  narrow layout stacks readable content. These are proposals, not fixed
  breakpoints or pixel-perfect instructions. No arbitrary fixed text heights.
- Use real anchors, with root-relative `/#...` destinations for shared links.
  Respect header offsets, reduced motion and keyboard navigation. Preserve
  useful About/GitHub access, remove visible employment-only links in approved
  scope, retain existing routes/assets and audit other references without
  rewriting them. If old `#approach` is referenced, use a compatible target
  without duplicate IDs or a hidden misleading navigation element.
- Contact email exists in `src/config/site.ts` and inherited navigation; verify
  it is still the intended public value. Confirm phone from an owner-approved
  source, normalise `tel:` URI and show a useful copyable value where suitable.
  If unavailable, leave phone acceptance blocked; no guessed number, disabled
  fake action or invented domain mailbox. Report the exact missing decision.
- H07 retains the existing TechnologyCarousel as a supporting visual. Use the existing source of technology entries; do not infer expertise levels or restrict enquiries to the displayed tools. Give the carousel sufficient width and keep its surrounding explanatory copy. Per the owner revision of 6 December 2026, omit the proposed H07 consultation button; keep other contact actions and position the emerald pause control above the carousel at the end. H07 wording remains provisional; retaining the carousel and non-exclusive framing are owner requirements.
- H07 uses the existing Access Control Demo case-study route and public repo
  destinations only after verification. No bypass of invitation gate, no real
  external demo calls in tests, no public claims of commercial AI projects.
- Proposed homepage title: `Bradley Laskey | Independent Software Engineer,
Melbourne`; description: `Independent software engineering in Melbourne.
Custom applications, systems integration, AI and automation, cloud deployment
and development support for businesses and agencies.` Adapt helper inputs to
  produce these effective values. Do not set unverified `PUBLIC_SITE_URL`,
  hardcode an origin or fix unrelated sitemap/robots issues here.

## Delivery sequence

1. Verify governance/approval, local repository identity, scope, current
   configuration, installed Spec Kit and existing baseline. Record exact test
   paths, existing project display fingerprint and known failures.
2. Establish typed content and shared confirmed contact/link ownership; add
   bounded tests. Work through H01–H04, H05 reuse, H06–H08. Compose the route
   in display order, align immediate navigation and metadata.
3. Verify all scenarios and acceptance criteria using independent expectations;
   perform responsive, keyboard, reduced-motion, link and project regression
   checks. Run repository quality gates; separate review and correct in-scope
   problems. Report outstanding decisions and render full first-draft preview.

The work is a single coherent local feature. Story-level checks are independently
verifiable, not a requirement to publish partial pages. Shared route composition
and shared config require coordinated serial edits. Do not parallel-edit the same
files without explicit ownership and integration arrangements.

## Release boundary and remaining decisions

The observed `.github/workflows/release.yml` retains `APPLICATION` and
`CONTAINER_REPOSITORY` as `qwik-website`, and dispatches via the inherited IaC
workflow. This is a potential cross-site release risk, not evidence that a
misdeployment occurred. Do not invoke it, modify it or use live credentials in
this feature. Domain/SEO/runtime release readiness remains a separate task.
No branch push, integration into main, deployment or publication is included.
Owner review of the local preview includes provisional H07, visual density,
consultation overlap and any proposed copy or shared-nav changes. See
[quickstart](quickstart.md) for exact verification and reporting instructions.
