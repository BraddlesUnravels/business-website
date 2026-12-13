# Assignment Register

## 005 button placement and restyle

**Outcome:** Produce the clarified feature specification and an implementation
plan with supporting design artifacts for
`specs/005-button-placement-n-restyle/`. The owner approved the complete
implementation scope on 2026-12-13. The current assistant is not the
implementer; preserve the application in this assignment.

**Baseline:** Branch `feat/004-button-centralization-and-restyle`, base
`cb8d6a944ad827a9f6058c32617138a8ada62852`. The working tree already contains
an unrelated modification to `.github/workflows/release.yml`; preserve it.
Before this assignment, there was no plan or `.project/` assignment for the
feature. The current plan remains a draft. The checkout selector now points to
`specs/005-button-placement-n-restyle`.

| Assignment                         | Owner               | State                                                             | Scope and handoff                                                                                                                                                                                                          |
| ---------------------------------- | ------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `005-ui-requirements-review`       | Frontend Specialist | Complete                                                          | Read-only review completed. Handoff: `.project/work-records/005-ui-requirements-review-frontend.md`.                                                                                                                       |
| `005-spec-governance-review`       | Software Architect  | Complete (host-relayed)                                           | Read-only review completed. The agent reported it could not write its work record; findings are retained below.                                                                                                            |
| `005-button-architecture-research` | Frontend Specialist | Initial review superseded; revised follow-up complete             | Initial recommendation was static recipes. Revised review assesses the owner's per-type component decision. Handoff: `.project/work-records/005-button-architecture-research-frontend.md`.                                 |
| `005-qwik-resumability-review`     | SSR Specialist      | Initial review superseded; revised follow-up complete             | Initial review covered recipe-based wrappers and modal/tab migration risks. Revised review assesses per-type components and the explicit exclusions. Handoff: `.project/work-records/005-qwik-resumability-review-ssr.md`. |
| `005-plan-architecture-review`     | Software Architect  | Initial review superseded; revised review complete (host-relayed) | Initial plan verdict applied to recipe-based design. The revised plan is ready for owner review; no material blocker.                                                                                                      |

All reviewers use the shared primary checkout and do not edit application
files. Their scopes were independent and read-only.
The coordinator owns specification integration and final verification.

### Revised component design follow-up

The owner clarified that each button type reused across the site must have
its own reusable component file, with no generic button component. Modal
buttons and diagram-component tabs are explicitly out of scope. This
supersedes the Frontend Specialist's earlier shared-style-recipe recommendation
and falls outside the prior architect approval, which reviewed that earlier
design. The specification, plan, research and quickstart have been revised;
the checklist records the intentional implementation-detail exception.

| Assignment                         | Owner               | State                    | Scope and handoff                                                                                                                                                                                                                       |
| ---------------------------------- | ------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `005-button-architecture-research` | Frontend Specialist | Complete; revised review | Confirmed revised plan alignment; live inventory must establish genuine reuse and compatible semantic/prop/event contracts. Handoff: `.project/work-records/005-button-architecture-research-frontend.md`.                              |
| `005-qwik-resumability-review`     | SSR Specialist      | Complete; revised review | Confirmed fixed-root components can preserve SSR/resumability when props and QRL ownership remain explicit; modal buttons and diagram tabs are preservation-only. Handoff: `.project/work-records/005-qwik-resumability-review-ssr.md`. |
| `005-plan-architecture-review`     | Software Architect  | Complete (host-relayed)  | Reviewed the revised plan against the owner decision and both updated specialist handoffs; ready for owner review, no material blocker. Separate UI contract unnecessary.                                                               |

### Owner approval and execution boundary

On 2026-12-13, the owner approved the entire specification and authorized
complete implementation of its in-scope requirements. This authorization is
active, not deferred. The current assistant is not the implementer; a
different authorized implementer may proceed when the approved-plan and
actionable-task prerequisites are complete. This approval does not authorize
merge, publication, release, deployment, infrastructure or permission
changes.

### Architect handoff (host-relayed)

This is the original pre-clarification review; its decision-needed items were
resolved by the owner's subsequent answers. F-005-01 through F-005-03 are
recorded in the feature clarifications. F-005-04 is superseded by the explicit
exclusion of modal buttons and diagram tabs; gallery controls remain in scope
with their existing contracts preserved. F-005-05/06 are addressed by the
live-inventory preflight and preservation-only checks for excluded controls.

**Verdict:** Decision needed. The outline is not an approval record. Preserve
the 001 theme and existing 003 diagram-tab and 004 gallery contracts.

- **F-005-01 — Blocking:** Reconcile the proposed `#efd778` button gold with
  the current approved theme token `#ffe48a` and avoid silently changing
  shared tokens or diagram colours.
- **F-005-02 — Blocking:** The boxed `B/L` header mark is proposed only in the
  outline; require owner approval or retain `BL`.
- **F-005-03 — Blocking:** Confirm the intended visual classification of
  controls such as 404/demo actions and whether ordinary navigation remains
  unchanged. Preserve existing roles and behavior.
- **F-005-04 — Blocking:** Styling diagram tabs, gallery controls, modal
  actions and other controls must not alter their approved semantics,
  geometry, focus or interaction contracts.
- **F-005-05 — Advisory:** The outline's inventory is from a static snapshot,
  not this live baseline. Build a fresh inventory before planning; move
  directory structure, Qwik wrappers, CSS utilities and component recipes to
  the plan.
- **F-005-06 — Advisory:** Add explicit regression coverage for tab ARIA,
  keyboard and no-script behavior; gallery targets and lifecycle; modal focus
  restoration; and existing destinations.

The architect could not write the assigned work-record file using its
read-only tools; this host-relayed handoff preserves the report.

### Revised plan review (host-relayed)

**Verdict:** Ready for owner review. The revised artifacts align with the
owner's per-type component requirement and explicit modal/diagram exclusions.
No separate UI contract is necessary.

- A live implementation inventory remains a required preflight; the plan
  already calls for it.
- The approved 001 responsive boundaries remain controlled by its existing
  contract.
- No material blocker was identified.

The architect could not write its work record in this session. This
host-relayed verdict is not implementation approval.

### Plan review (host-relayed)

**Verdict:** The design is coherent and ready for owner review; no material
architecture contradiction was found. This is not implementation approval.

- **F-005-AR-01 — Blocking for implementation, not owner review:** Constitution
  III requires actionable, dependency-ordered tasks with traceability from
  requirements to implementation and verification. `tasks.md` has not been
  generated; add it after plan review and check task-to-acceptance coverage
  before any implementation.
- No standalone UI contract is necessary for this presentation-only change;
  the specification and existing 003/004 contracts remain authoritative.

The architect could not write its assigned work-record file using its
read-only tools; this host-relayed handoff preserves the report.

### Frontend Specialist handoff

The live inventory confirmed 15 native button JSX occurrences and two modal
close controls. The attachment's inventory is useful but should not replace a
fresh planning inventory. The frontend review confirms that navigation links,
commands and form submits must retain their semantics; 003 tab keyboard,
selection and no-script behavior must remain intact; 004 gallery target size,
geometry, focus and media lifecycle must remain intact; and modal focus
restoration, mobile-menu behavior and protected demo submission are
regressions to guard against. The proposed B/L mark, exact palette, CTA
hierarchy and CSS geometry are not established by approved specs. Detailed
evidence and acceptance-versus-planning guidance are in the linked work
record.

**Release condition:** The clarified specification and checklist remain
authoritative; the plan and research/design artifacts are reviewed against the
live baseline and applicable approved contracts. No implementation, release,
branch change or modification of the unrelated workflow change.
