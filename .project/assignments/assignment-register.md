# Assignment register

## TY-003 — Specify Typography refactor

- **Status:** Specification and all tasks owner-approved 9 December 2026;
  explicit implementation authority remains required.
- **Owner:** Coordinator; Software Architect provides contract assessment
- **Branch/base:** `refactor/typography-component` at
  `a929afb7c68201adb073abba005be950f885b086`
- **Brief:** `.project/assignments/TY-003-typography-specification.md`
- **Specification:** `specs/003-typography-refactor/spec.md`, approved revision 3
- **Plan:** `specs/003-typography-refactor/plan.md`, with quickstart, tasks,
  research, data model, UI contract, all-caller inventory and focused test plan.
  Referenced delivery design for the approved specification/task set;
  no execution authority is implied.
- **Records:** `.project/work-records/TY-003-coordinator.md` and
  `.project/work-records/TY-003-software-architect.md`
- **Dependencies:** Ratified constitution and current source inspected.
- **Architect handoff:** `typography-architect` synchronous task completed;
  assessment relayed in the architect record because its tools were read-only.
- **Owner clarifications:** Drop legacy tones and the unused `header-text`
  variant without compatibility aliases.
- **Next action:** Obtain explicit implementation authority, confirm the
  applicable 002/base candidate and overlapping ownership, then execute the
  approved tasks with required verification and separate review.
- **Validation:** TY-A01–TY-A03 incorporated; all 16 specification checklist
  items pass coordinator validation. Prettier and diff whitespace checks pass.
  No second architect verdict claimed.
- **Boundary:** No implementation, commits, push, merge, publication or release.
- **Historical assignments:** HP-001 entries below are retained historical
  records; feature 001 is retired and is not an active prerequisite.

## HP-001 — Implement approved business homepage

- **Status:** Owner signed off local implementation; verification pending
- **Owner:** Coordinator
- **Implementation branch:** `feat/001-business-homepage`
- **Base:** `spec-kit-setup` at `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Last independently reviewed candidate tree:** `589d02f643bd5e60dab370220c1019f5ae62b9a6`; subsequent owner-requested carousel and footer changes are not covered by that review.
- **Plan:** `specs/001-business-homepage/plan.md` (owner-approved for local implementation)
- **Brief:** `.project/assignments/HP-001-homepage-implementation.md`
- **Author work record:** `.project/work-records/HP-001-frontend-specialist.md`
- **Coordinator record:** `.project/work-records/HP-001-coordinator.md`
- **Dependencies:** Repository, governance and requirements review complete. Owner-confirmed phone and email available.
- **Next action:** Browser-level acceptance evidence remains pending because the baseline production build fails before server startup; the final changed candidate needs separate review.
- **Review:** R2 reviewed tree `589d02f643bd5e60dab370220c1019f5ae62b9a6`; no findings, verification pending browser evidence.
- **Release boundary:** Local changes only. No push, merge, publish, release, DNS, IaC, permissions or production access.

## HP-001-R1 — Review homepage candidate

- **Status:** Verification pending
- **Owner:** Independent Reviewer
- **Base:** `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Candidate tree:** `360aaae30d789fc78fb3b374b7bbccf5e51659af`
- **Checkout:** `/Volumes/NetacSSD/code/business-website-review-hp001`
- **Brief:** `.project/assignments/HP-001-independent-review.md`
- **Reviewer work record:** `.project/work-records/HP-001-independent-reviewer.md`
- **Dependency:** HP-001 candidate isolated and focused checks recorded.
- **Outcome:** No findings on tree `360aaae30d789fc78fb3b374b7bbccf5e51659af`; verification pending because isolated dependencies and browser checks were unavailable.
- **Integration:** Blocked pending review and required browser verification.

## HP-001-R2 — Review updated homepage candidate

- **Status:** Verification pending
- **Owner:** Independent Reviewer
- **Base:** `6f7c9b16291011bb2b14be1853b12491c1d6852b`
- **Candidate tree:** `589d02f643bd5e60dab370220c1019f5ae62b9a6`
- **Checkout:** `/Volumes/NetacSSD/code/business-website-review-hp001`
- **Brief:** `.project/assignments/HP-001-independent-review-r2.md`
- **Reviewer work record:** `.project/work-records/HP-001-independent-reviewer-r2.md`
- **Dependency:** Updated candidate includes the selected-work order regression test and evidenced task progress.
- **Outcome:** No findings on tree `589d02f643bd5e60dab370220c1019f5ae62b9a6`; focused tests, types, lint and format pass; browser verification blocked by the baseline build failure.
- **Integration:** Blocked pending independent verification and browser evidence.
