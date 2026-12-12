# Assignment register

Coordinator-owned. One row per independently reviewable outcome.

| ID      | Owner                | Outcome                                                                                                        | State              | Next owner / action                                                                                  | Work record                                            |
| ------- | -------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 004-A1  | Frontend Specialist  | Advisory: layout, interaction, accessibility and video lifecycle design for the stacked media gallery          | Complete           | — (advice reconciled into D04–D21)                                                                   | `.project/work-records/004-A1-frontend-specialist.md`  |
| 004-A2  | SSR Specialist       | Advisory: server render, height reservation, pre-enhancement state, resumability and hydration for the gallery | Complete           | — (advice reconciled into D04–D21)                                                                   | `.project/work-records/004-A2-ssr-specialist.md`       |
| 004-R1  | Independent Reviewer | Review phase 1: `spec.md` + requirements checklist                                                             | Approved (round 3) | — spec.md sha256 91b12d28…ecfa9c, checklist 050d083f…51b1a; F01–F13 resolved (F09 needed 2 attempts) | `.project/work-records/004-R1-independent-reviewer.md` |
| 004-AR1 | Software Architect   | Plan readiness review of `plan.md` and design artifacts                                                        | Dispatched         | Software Architect — plan readiness verdict                                                          | `.project/work-records/004-AR1-software-architect.md`  |
| 004-R2  | Independent Reviewer | Review phase 2: plan, research, data model, contract, quickstart                                               | Pending            | After architect verdict                                                                              | `.project/work-records/004-R2-independent-reviewer.md` |
| 004-R3  | Independent Reviewer | Review phase 3: tasks + cross-artifact consistency                                                             | Pending            | After tasks draft                                                                                    | `.project/work-records/004-R3-independent-reviewer.md` |

**Feature:** `specs/004-stacked-media-gallery/`
**Branch:** `feat/004-stacked-media-gallery` (local only) • **Base SHA:** `88e6de750d5a235244f820e5c60a594d436c100d`
**Scope of authority:** planning artifacts only. The owner (unavailable) directed the coordinator to complete the specification set without asking questions. No implementation, commit, push, merge or release is authorised.
**Decision log:** `.project/work-records/004-coordinator-decisions.md`
