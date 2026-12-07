# HP-001 — Coordinator work record

## Baseline and authority

- Implementation branch: `feat/001-business-homepage` (created locally at developer request).
- Base branch: `spec-kit-setup`
- Base SHA: `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- Working tree before assignment: clean.
- Repository: `BraddlesUnravels/business-website`; origin matches.
- Toolchain: Bun `1.4.5`; `package.json` pins `bun@1.4.5`.
- Constitution: owner-ratified 5 December 2026.
- Plan: owner-approved 5 December 2026 for local implementation only.
- Release boundary: no push, merge, publication, release, DNS, permissions,
  infrastructure or production access.
- Owner confirmed the public phone and existing public email in this session.

## Requirements checklist review (read-only)

The unchecked marks in `specs/001-business-homepage/checklists/requirements.md`
are not treated as failures. No checklist file or marker was changed.

| Item   | Pre-implementation assessment and evidence                                                                                                                                                                                                                  |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CHK001 | Satisfied: spec purpose/audiences and engagement flexibility align with constitution Principle I and project decisions.                                                                                                                                     |
| CHK002 | Satisfied: source explicitly marks §1–4, §6, §8 as approved, §7 provisional and §5 deferred; spec FR-012 preserves copy and excludes notes.                                                                                                                 |
| CHK003 | Satisfied: four stories have independent tests covering enquiry/contact, process/reasons, work/evidence and navigation/accessibility.                                                                                                                       |
| CHK004 | Satisfied: checklist traceability maps FR/NFR to T001–T030 and SC-001–007; implementation results remain for later.                                                                                                                                         |
| CHK005 | Satisfied: spec H01–H08 order, counts, anchors and source status align with plan and tasks; H05 reuses `#selected-projects`; `#approach` compatibility is explicitly assigned for assessment.                                                               |
| CHK006 | Satisfied: NFR-001 and explicit exclusions prohibit new service routes, backend, dependencies, analytics and release work.                                                                                                                                  |
| CHK007 | Satisfied: plan retains Qwik/Qwik City/TypeScript/Tailwind/Bun and labels new paths as proposals to validate against repository patterns.                                                                                                                   |
| CHK008 | Satisfied: phone/email confirmation, provisional H07 and deferred project selection are explicit; owner has since supplied the contact values.                                                                                                              |
| CHK009 | Satisfied: ratified constitution, plan approval, local repository, branch, base and clean tree verified.                                                                                                                                                    |
| CHK010 | Satisfied as a requirement: NFR-006 and exclusions protect projects/routes/media/demo; task T005/T018/T020/T027 specify evidence. Baseline comparison remains implementation work.                                                                          |
| CHK011 | Satisfied: limited nav changes are expressly included in the owner-approved spec; broader recruitment/SEO cleanup is deferred.                                                                                                                              |
| CHK012 | Satisfied: plan/tasks exclude release operations and identify inherited `qwik-website` workflow target risk.                                                                                                                                                |
| CHK013 | Satisfied: active feature selector and prerequisite script resolve `001-business-homepage`; Spec Kit integration is present. No artifacts regenerated.                                                                                                      |
| CHK014 | Requirements-quality criterion satisfied: tasks T005 and T026–T030 specify baseline/final checks, independent copy review, separate review and handoff. Execution evidence is partial; build/e2e and browser-level acceptance remain blocked or unverified. |
| CHK015 | Satisfied: spec FR-008, plan, task T019/T020 and copy §7 require the existing carousel once in H07, non-exclusive experience framing, contact CTA and responsive/reduced-motion verification.                                                               |

No material cross-artifact conflict found. The phone was previously unconfirmed;
the spec explicitly allowed unaffected work to proceed. It is now owner-confirmed.

## Baseline checks

- `bun install --frozen-lockfile`: PASS, no changes.
- `bun run fmt.check`: PASS.
- `bun run lint`: PASS.
- `bun run build.types`: PASS.
- `bun run build`: FAIL before implementation in Vite/Rolldown:
  `[INVALID_OPTION]` invalid substitution of a Qwik City generated
  `../node_modules/...index.qwik.mjs_entry_ErrorBoundary` for `[name]` in
  `output.chunkFileNames`.
- `bun run test.unit`: 159 pass / 1 fail. Existing
  `test/config/partytown.test.ts` reports `PARTYTOWN_LIBRARY_PATH` as
  `/~partytown/1.0.5/` while installed Partytown package is `1.0.6`.
- `bun run test.e2e`: FAIL before browser startup. Its configured server invokes
  `bun run build.docker` and the client build fails with the same Vite/Rolldown
  `[INVALID_OPTION]` Qwik-generated `[name]` chunk-path error.

Do not classify these baseline failures as homepage regressions or fix them
unless a change directly required by the feature causes or resolves them.

## Current work

The Frontend Specialist's homepage implementation files and author work record
are present in the shared worktree. The specialist session was cancelled
before handoff, so its work record still says implementation is in progress.
The developer requested a local feature branch; the uncommitted candidate was
moved from `spec-kit-setup` to `feat/001-business-homepage` without switching
the base SHA.

## Candidate and review outcome

- Current reviewed application/task candidate tree:
  `589d02f643bd5e60dab370220c1019f5ae62b9a6`, based on
  `6f7c9b16291011bb2b14be1853b12491c1d6852b`.
- `fmt.check`, `lint`, `build.types`, Playwright discovery (26 tests), and the
  focused homepage/config/SEO unit tests (9 tests) pass.
- Full unit suite: 163 passed; one unchanged Partytown path mismatch remains.
- `build` and `test.e2e` fail before browser execution on the baseline Vite/
  Rolldown invalid Qwik-generated `[name]` chunk path.
- Development-server SSR probe was blocked by the Vite command lock owned by
  another process on port 5173. It was not bypassed, contacted or stopped.
- Independent reviews R1 and R2 reported no findings. R2 reproduced focused
  tests, types, lint and format in the separate checkout. Its verdict remains
  **Verification pending** because browser-level responsive, keyboard and
  reduced-motion evidence could not be obtained.
- The testing standard and homepage tests now prefer semantic/stable selectors;
  exact approved copy is asserted only in the separate source-derived content
  test.
- `docs/testing.md` is absent; the existing testing standard was updated.

The local candidate is not ready for unqualified owner acceptance. Tasks T014,
T017, T020, T023, T024, T026, T029 and T030 remain unchecked pending the
recorded interaction/browser, metadata, visual, review-verification and
handoff evidence. No release or production operation was attempted.

## Owner sign-off and subsequent changes, 6 December 2026

The owner signed off the local implementation as completed and requested a
local commit. This records the owner's decision, not a claim that the
outstanding verification passed or that release was authorised. The prior
independent review applies to tree `589d02f643bd5e60dab370220c1019f5ae62b9a6`,
not the subsequent owner-requested carousel and footer changes. The remaining
verification tasks above stay unchecked.

After that review, the owner requested removal of the H07 technology
requirements button, revised the carousel control and description layout, and
supplied the ABN for a configurable footer with copyright and version.
Focused homepage, carousel and footer tests, type-check and lint passed during
those changes; browser checks remain blocked by the baseline build failure.

The owner also suggested exploring a classy three-screen homepage that fits
together naturally tomorrow. This is recorded as a deferred design idea in
`docs/governance/project-level-decisions.md`, not authorised implementation.
