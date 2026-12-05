# HP-001 — Implement approved business homepage

## Authority and outcome

Implement `001-business-homepage` locally against the owner-approved specification,
plan and task list. Compose the approved H01–H08 homepage, preserve H05 selected
work and its existing routes/data/media, move the existing technology carousel
to H07 exactly once, align only the approved shared navigation/identity elements,
and add focused tests. The developer supplied the public phone and confirmed the
existing public email in this session. Use those values in the shared contact
owner; format the visible phone readably and use a valid international `tel:`
URI.

The project is `business-website`, separate from the employment portfolio.
Keep exact approved copy outside provisional H07 unchanged. Do not render
editorial notes or the alternative H06 introduction. H07 wording remains
provisional and must be identified as such for owner review.

## Assignment details

- **Base SHA:** `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Implementation branch:** `feat/001-business-homepage`
- **Base branch:** `spec-kit-setup`
- **Owner:** Frontend Specialist
- **Work record:** `.project/work-records/HP-001-frontend-specialist.md`
- **Authoritative inputs:** `specs/001-business-homepage/spec.md`,
  `plan.md`, `tasks.md`, `quickstart.md`, and the two referenced copy/visual
  documents.
- **Repository guidance:** `AGENTS.md`, `.github/copilot-instructions.md`,
  `.specify/memory/constitution.md`, applicable standards in
  `docs/governance/standards/`, and `.github/skills/portfolio-content/`,
  `project-media/`, and `code-review/SKILL.md`.
- **Owned paths:** Homepage route/hero/section components; homepage content
  module; approved shared contact/navigation/metadata code; focused existing
  unit and Playwright tests; task checkboxes when evidence supports completion;
  author work record.
- **Excluded paths:** Project catalog/modules and project data; project routes
  and media; demo access controls; analytics; unrelated runtime/SEO
  infrastructure; release workflows, Docker/IaC, secrets, original employment
  repository, and production systems.
- **Dependencies:** Preflight and checklist assessment complete. No parallel
  implementation writer.

## Acceptance cases

1. H01–H08 render in spec order; copy/counts match the approved source,
   retaining H07 provisional status and no internal notes.
2. Services show eight paid offerings plus advice. Consultation/process/hero
   actions link to contact; View my work links to selected work.
3. H05 remains unchanged against the captured catalog/card baseline.
4. H07 has the existing carousel once, with its existing technology catalogue,
   accessible labels/reduced-motion behaviour, non-exclusive experience copy,
   verified demo/repository links, and no demo-gate change.
5. H08 uses owner-confirmed contact values, with no form or invented address.
6. Shared navigation reaches Services, Selected Work and Contact from other
   routes; preserve About/GitHub access and mobile menu behaviour, hiding only
   approved visible employment-specific links.
7. Page metadata uses the approved business identity without changing canonical
   origin safety. Responsive semantics, keyboard/focus, zoom and reduced-motion
   behaviour meet the specification.

## Focused checks and release conditions

Run format, lint, strict typecheck, unit, build and browser checks as available.
The recorded baseline has:

- `fmt.check`, `lint`, `build.types`: PASS.
- `build`: FAIL before changes in Vite/Rolldown with invalid Qwik-generated
  `[name]` chunk substitution.
- `test.unit`: 159 passed, 1 baseline failure; Partytown configured path is
  `1.0.5` while installed package is `1.0.6`.
- Browser tests have not established a baseline; their web server invokes the
  blocked production build.

Do not repair unrelated baseline issues or weaken tests. Report any changed
behaviour that cannot be exercised because the build remains blocked. Never
push, merge, publish, deploy, invoke the release workflow, or touch live
credentials.

## Handoff

Record changed paths, task evidence, baseline/current outcomes, exact candidate
revision, provisional H07 copy, accessibility/responsive evidence, open review
findings, and any unverified acceptance. Stop for independent review and owner
acceptance.
