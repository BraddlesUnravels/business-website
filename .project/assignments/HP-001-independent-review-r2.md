# HP-001-R2 — Independent review of updated homepage candidate

## Review target

- **Base:** `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Candidate tree:** `589d02f643bd5e60dab370220c1019f5ae62b9a6`
- **Clean separate checkout:** `/Volumes/NetacSSD/code/business-website-review-hp001`
- **Implementation branch in primary checkout:** `feat/001-business-homepage`
- **Author work record:** `.project/work-records/HP-001-frontend-specialist.md`
- **Prior review record:** `.project/work-records/HP-001-independent-reviewer.md`
- **Reviewer work record:** `.project/work-records/HP-001-independent-reviewer-r2.md`
- **Owner:** Independent Reviewer

Read this brief first, then search relevant `.project/work-records/` for HP-001.
Confirm the isolated checkout is at the assigned base and staged candidate tree.
Review its full staged diff and relevant callers/tests against the acceptance
cases in R1 and the implementation brief. The updated candidate adds only a
selected-work card-order browser assertion and evidence-backed task progress.
Write findings and evidence only to your own work record. Do not edit tracked
candidate files.

The previous review could not run checks because this detached checkout had no
dependencies. That failed tool invocation satisfies the missing-dependency
precondition for installation. In this isolated checkout only, run
`bun install --frozen-lockfile` using the pinned Bun version; this should affect
only ignored `node_modules/`. Then run focused homepage/config/SEO unit tests,
`bun run build.types`, `bun run lint` and `bun run fmt.check`, as available.
The source build/e2e failure is already recorded at baseline: Vite/Rolldown
rejects a Qwik-generated path in the `[name]` chunk pattern. Do not claim
browser tests passed if the production build prevents them from starting.

## Required review

Review against `specs/001-business-homepage/spec.md`, `plan.md`, `tasks.md`,
`quickstart.md`, the approved homepage copy and visual reference, constitution,
and applicable UI/testing/readability standards.

Check:

1. H01–H08 order, semantic structure, copy fidelity, all approved service,
   process and reason entries, omission of editorial/alternative copy, and
   H07 provisional status.
2. Owner-confirmed direct phone/email links, shared contact ownership,
   navigation destinations, metadata title/description and unchanged canonical
   origin safety.
3. H05 selected-work component/data/routes/media remain unchanged; H07 uses
   the existing technology carousel once, preserves its catalogue, makes all
   items available with reduced motion, provides accessible motion control,
   uses verified evidence links, and preserves the gated demo route.
4. Keyboard, mobile navigation/focus, reduced motion and responsive structure;
   avoid fragile copy-based element identification in homepage tests.
5. Scope isolation: no project-data/media, demo-gate, analytics, dependency,
   infrastructure, release, secret or unrelated SEO changes.

Report only actionable defects with severity, precise path/line, trigger and
impact, or `No findings.` State limits separately and report the exact reviewed
candidate tree.
