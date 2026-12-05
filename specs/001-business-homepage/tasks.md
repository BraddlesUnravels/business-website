# Tasks: Business website homepage

**Feature:** `001-business-homepage`  
**Inputs:** [Spec](spec.md), [Plan](plan.md), [Quickstart](quickstart.md),
[Requirements checklist](checklists/requirements.md)  
**Status:** Owner signed off the local implementation on 6 December 2026;
verification remains incomplete as recorded below and in the coordinator work
record. Sign-off does not establish that unchecked verification passed.

Tasks are ordered by dependency. IDs remain stable. `[USn]` maps to user stories
in the specification. The plan's proposed new paths may be adapted after local
inspection; record actual paths rather than inventing unnecessary files. Tests
are required. Tick a task only when its result is evidenced; a blocked task
stays unchecked. Report
deviations and their authority. No task authorises a push, release, deployment
or changes to the original employment portfolio.

## Phase 1 — Preflight and baseline (blocking)

- [x] T001 Read `AGENTS.md`, `.github/copilot-instructions.md`, `.specify/memory/constitution.md`, `docs/governance/project-level-decisions.md`, applicable development standards, this spec/plan/task list and reference copy/visuals. Confirm owner approval, constitution status and task scope; stop before edits if authorisation is absent. Resolve requirement conflicts before affected work.
- [x] T002 Verify local `git remote -v`, current branch, HEAD and `git status --short`; confirm separate `business-website`, preserve existing modifications and concurrent work. Inspect installed Spec Kit configuration and available commands/active feature; use existing integration if present, do not overwrite or invent config. Record actual branch and baseline SHA.
- [x] T003 Read `README.md`, applicable `docs/governance/standards/`, and relevant `.github/skills/portfolio-content/SKILL.md`, `project-media/SKILL.md` and `code-review/SKILL.md` instructions. Inspect `package.json`, lockfile, `src/routes/index.tsx`, hero, project list, technology carousel, layout, config, SEO helper and relevant tests. Record actual paths and current behaviour.
- [x] T004 Inspect `.github/workflows/release.yml` and `docs/governance/project-level-decisions.md` read-only; confirm no release actions are needed for the local task. Record inherited `qwik-website` target risk and leave release/credentials/IaC unchanged (NFR-006).
- [x] T005 Use the pinned Bun and frozen install; run baseline checks listed in `quickstart.md`, or record precise blockers. Capture current homepage screenshots at narrow/wide widths if practical, existing selected-project card IDs/titles/order/featured data/routes/media, navigation targets, existing carousel entries and behaviour, and test baseline. Do not reset the repo or mark failures as regressions without evidence.
- [x] T006 Record requirement/plan/task consistency against `checklists/requirements.md`; use installed Spec Kit analysis if available without regenerating approved artifacts. Recheck Constitution Check in `plan.md`; resolve blocking scope, source or governance conflicts. Identify actual test files and contact confirmation status.

**Checkpoint:** Local authorised target verified, baseline recorded, governing
requirements clear. Missing phone confirmation blocks contact acceptance, not
all unaffected local work. No live deployment needed.

## Phase 2 — Shared foundations

- [x] T007 Add typed runtime homepage content at `src/content/homepage.ts` (or verified equivalent), using the approved source for H01–H04, H06 and H08, and separate provisional H07 content. Preserve all entries and stable IDs. Do not import historical source Markdown into public runtime or duplicate project data (FR-002–005, FR-007–009, FR-012; NFR-005).
- [x] T008 Inspect `src/config/site.ts` and `src/lib/site-link-sets.ts`; verify existing public email and obtain confirmed public phone value from an owner-approved source. Define single shared contact ownership and valid `tel:`/`mailto:` destinations. If phone unconfirmed, record blocking decision, do not invent a value (FR-009–010).
- [x] T009 Add or adapt relevant tests under `test/` and `playwright/` for approved content counts, exact copy evidence, section order, contact/anchor contracts and preserved selected-work baseline. Expectations must be independently derived from approved copy/baseline, not the new content object. Reuse existing suites where appropriate; identify assertions intentionally changing with the new requirements (NFR-007).

## Phase 3 — US1: Understand services and enquire (P1)

- [x] T010 [US1] Update `src/components/ui/home-page-header.tsx` with H01 approved copy, single H1, CTAs and 3 credibility points. Reuse suitable `view-projects-button.tsx` behaviour without duplicate CTA; ensure full headline readable without animation (FR-002).
- [x] T011 [US1] Implement H02 service section using typed content and suitable existing UI primitives (proposed `src/components/ui/homepage/services.tsx`). Render all nine full entries, distinguish free advice from eight paid offerings; responsive readable cards/list (FR-003).
- [x] T012 [US1] Implement H03 consultation callout (proposed `src/components/ui/homepage/consultation.tsx`); retain both advice/consultation messages, free/no obligation, no duration, CTA to contact (FR-004).
- [x] T013 [US1] Implement H08 contact section (proposed `src/components/ui/homepage/contact.tsx`) using approved text, location and confirmed shared contact links; provide no fake link if missing contact value. Record blocker and complete only when both destinations verified (FR-009).
- [ ] T014 [US1] Compose H01–H03 and H08 in `src/routes/index.tsx` in their eventual relative order, keeping existing project list and remaining sections available during local work; verify primary CTA, services and contact behaviour using T009 tests and browser check. Final composition occurs in T021 (SC-001–002).

## Phase 4 — US2: Engagement and working relationship (P1)

- [x] T015 [US2] Implement H04 process (proposed `src/components/ui/homepage/process.tsx`) using semantic ordered stages 01–06, full descriptions, closing text/CTA, any-stage engagement message; no interactive wizard or required funnel (FR-005).
- [x] T016 [US2] Implement H06 reasons (proposed `src/components/ui/homepage/why-work-with-me.tsx`), primary two-paragraph intro and all 15 reasons. Keep alternative intro and editorial notes out of rendered output (FR-007, FR-012).
- [ ] T017 [US2] Verify ordered lifecycle, all 15 titles/descriptions, reading order and process CTA in relevant render/browser checks. Record visual density and possible consolidation separately, do not alter first-draft source (SC-001–002, SC-004).

## Phase 5 — US3: Assess evidence (P1)

- [x] T018 [US3] Reuse H05 existing `src/components/ui/project-display/project-list.tsx`, catalog and anchor. Compare against T005; preserve project flags, order, routes, media and card content. Do not introduce placeholder or label every card as commercial work (FR-006).
- [x] T019 [US3] Implement H07 technical credibility (proposed `src/components/ui/homepage/technical-credibility.tsx`) with four areas and provisional copy; inspect existing `technology-carousel.tsx`, verified project/repository URLs and supporting evidence. Move and reuse the existing carousel exactly once, under Technologies and expertise, with its verified existing catalogue and sufficient width. Remove the previous hero placement. Use the revised provisional copy to frame technologies as examples of experience, not a fixed stack or limit on enquiries. Per the 6 December owner revision, omit the proposed H07 consultation button and position the emerald pause control above the carousel at the end. Do not replace the carousel with static chips or add unsupported entries. Preserve demo route and invitation gate; separate personal proof from commercial experience (FR-008).
- [ ] T020 [US3] Verify work CTA, baseline card comparison, representative existing project route, H07 links, carousel presence (once), catalogue parity, non-exclusive copy and consultation context, pause-control placement, and demo gate regression using existing test configuration. Do not access live gated demo or external services with production secrets. Record provisional H07 wording for owner review (SC-003).

## Phase 6 — US4: Navigation, page composition and accessibility (P1)

- [x] T021 [US4] Finish `src/routes/index.tsx` composition H01–H08 in order, preserve main landmark and compatible existing anchors; remove replaced employer-oriented homepage approach block only, retain its detail route and assess `#approach` compatibility. Keep semantic structure and visible section flow (FR-001, FR-010, FR-012).
- [x] T022 [US4] Align `src/lib/site-link-sets.ts` and relevant `src/components/layout/` header/footer/nav with approved limited navigation proposal; Services/Selected Work/Contact reachable from other routes, retain About/GitHub access where useful, hide visible employment-only résumé/SEEK links if present without deleting assets/routes. Preserve mobile menu/focus. Report unrelated recruitment remnants (FR-010–011).
- [ ] T023 [US4] Set homepage title/description in `src/routes/index.tsx` via `src/lib/seo.ts`; align shared identity in `src/config/site.ts` only as necessary. Verify effective metadata and safe canonical behaviour in configured/unconfigured tests; no hardcoded origin or sitemap/robots rewrite (FR-011).
- [ ] T024 [US4] Use existing typography/theme and responsive layout primitives; check all eight sections at 375/390, 768, 1440 CSS px, wide as practical, and at 200% zoom. Verify no clipping/overflow, headings, accessible names, focus, contrast, keyboard order, mobile menu, header offsets and reduced motion, including carousel readability and accessible names without relying on movement. Fix issues in scope (NFR-002–004; SC-004).
- [x] T025 [US4] Complete Playwright navigation, homepage content and regression coverage under `playwright/`; exercise cross-route links, both contact destinations, actual work anchor, keyboard/mobile interactions, relocated carousel and reduced-motion regression, consultation link and metadata. Use tests appropriate to observable behaviour; no real external demo calls or analytics changes (SC-001–005).

## Phase 7 — Verification, review and handoff

- [ ] T026 Check runtime text against reference copy independently; capture section/count evidence and full-page desktop/tablet/mobile screenshots. Capture the carousel in context and confirm the non-exclusive framing. Flag H07 provisional wording, visual density, consultation repetition, shared identity/link adjustments and any owner decisions; do not silently revise approved copy (SC-001, SC-007).
- [x] T027 Update applicable existing standards only where actual implementation conventions changed. Do not recreate missing inherited guides without approval. Inspect final diff including lockfile, project data/routes/media, analytics, secrets and release files. Verify NFR-001, NFR-005–006 and report deferred issues; no broader refactor.
- [x] T028 Run final checks from `quickstart.md`: `bun run fmt.check`, `bun run lint`, `bun run build.types`, `bun run build`, `bun run test.unit`, `bun run test.e2e` (or equivalent confirmed full CI with same coverage). Record commands, PASS/FAIL/NOT RUN, baseline/new failures and actual evidence. Fix in-scope regressions without weakening valid assertions. Preserve preview build if `ci` removes `dist/` (SC-006).
- [ ] T029 Perform a separate review pass (another reviewer if available; otherwise a distinct pass with disclosed limitation) using spec, Constitution Check and task/acceptance coverage. Verify exact copy, evidence labels, links, access boundary, minimal scope, and release isolation. Resolve in-scope findings and re-run affected checks; document unresolved items (SC-007).
- [ ] T030 Deliver local preview instructions, screenshots, changed paths, actual branch/base/current SHA, requirement-to-evidence mapping, task completion status, check outcomes, material decisions, blockers and remaining work. State whether feature is ready for owner acceptance or blocked. Stop for owner review; no push, merge, publish or deployment.

## Dependencies and sequencing

```mermaid
flowchart TD
    A[T001–T006 Preflight] --> B[T007–T009 Foundations]
    B --> C[T010–T014 US1]
    C --> D[T015–T017 US2]
    D --> E[T018–T020 US3]
    E --> F[T021–T025 US4 and integration]
    F --> G[T026–T030 Verify, review, handoff]
```

A single agent can complete this sequence. No parallel agent workflow is
required; the route and shared config have overlapping ownership, so tasks
are intentionally serial unless separately coordinated. User stories have
independent verification scenarios in `spec.md`. Acceptance requires all
applicable SC-001–007, not merely checked boxes.
