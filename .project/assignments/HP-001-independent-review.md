# HP-001-R1 — Independent review of homepage candidate

## Review target

- **Base:** `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Candidate tree:** `360aaae30d789fc78fb3b374b7bbccf5e51659af`
- **Clean separate checkout:** `/Volumes/NetacSSD/code/business-website-review-hp001`
- **Implementation branch in primary checkout:** `feat/001-business-homepage`
- **Author work record:** `.project/work-records/HP-001-frontend-specialist.md`
- **Reviewer work record:** `.project/work-records/HP-001-independent-reviewer.md`
- **Owner:** Independent Reviewer

Read this brief first, then search relevant `.project/work-records/` for HP-001.
Review only the exact candidate staged in the separate checkout; confirm its
base and tree, read the full relevant diff and surrounding callers/tests. Write
findings and evidence only to your own work record. Do not edit the candidate.

## Acceptance cases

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
   no fragile copy-based element identification in the revised homepage tests.
5. Scope isolation: no project-data/media, demo-gate, analytics, dependency,
   infrastructure, release, secret or unrelated SEO changes.

## Validation evidence and known limits

- `bun run fmt.check`, `bun run lint`, `bun run build.types`: PASS.
- Focused homepage/config/SEO unit tests: 9 passed.
- Full unit suite: 163 passed, 1 known baseline failure in
  `test/config/partytown.test.ts` (path 1.0.5 vs installed 1.0.6).
- Playwright test discovery: 25 tests in 6 files.
- Production build and `bun run test.e2e`: blocked before browser execution by
  the baseline Vite/Rolldown invalid Qwik-generated `[name]` chunk path.
- Local dev-server smoke test was blocked by a Vite process lock held by an
  existing process on port 5173; it was not bypassed or stopped.
- `docs/testing.md` is absent; the existing governance testing standard and
  `.github/skills/code-review/SKILL.md` are available.

Review the candidate independently; do not assume these checks prove browser
behaviour. Report actionable findings with severity, precise path/line,
trigger and impact, or report `No findings.` State review limits separately.
