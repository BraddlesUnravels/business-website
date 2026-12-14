# Agent collaboration

Apply alongside repository standards (including agent-operation/review-iteration); do not weaken existing rules. Surface material conflicts to developer. Leads resolve the standard via repository guidance and supply its path. Load only applicable sections below, once per session/version; reuse context on resume. If unavailable, notify lead before relying on it. Never load the whole catalogue by default.

## 1. Mode and ownership

Declare mode in brief. Coordinator: planning/implementation; Research Lead: research. Resolve unclear write authority before action.

- Implementation: inspect baseline, brief, guidance and relevant records; edit assigned scope/worktree only. Preserve other work; agree shared contract/single editor through Coordinator. Exact-candidate review required; Coordinator owns integration/full CI.
- Research: source and active branches read-only; authorised disposable experiments with synthetic data only. No production edits, live writes, persistent migrations, deployment or credential exposure. Return evidence, not implementation approval. Selective independent research verification, not mandatory implementation iteration.

## 2. Communication and records

Report only actionable deltas. No compulsory tables, empty sections, repeated brief/history, ceremonial updates or full successful logs. Expand for blockers, uncertainty, decisions and risks; never omit decisive evidence. Attribute observed vs reported vs inferred results. Persist material changes once; message their record reference, ID, changed result/revision and next action if needed.

Use existing formats and consuming-repository paths:

- Plans: `.project/plans/`; briefs/register: `.project/assignments/` (Coordinator owns register); participant records: `.project/work-records/` (each writes only their own).
- Research: `.project/research/` (lead-owned question, baseline/versions, evidence, limitations, recommendation); participant records for delegated evidence when needed. Preserve reproduction steps/artifacts for material experiments.
- Shared filesystem: assigned absolute record path. Isolated: relay exact record/revision through host; no duplicate scratchpad. Reconcile actual state on resume.

Initial implementation handoff: IDs, base/candidate SHA, entry point/contract, acceptance reference, focused command/outcome and limitations. Subsequent reply: finding ID, revised SHA, fix/counterevidence addressing trigger and observed result. Reviewer finding: stable ID, impact class, location/trigger, expected vs observed, consequence, smallest required outcome/evidence, count/disposition. Retest: changed disposition, evidence and exact verdict. Decisions: known/unknown, recommendation/trade-off, owner/action.

## 3. Implementation review (Coordinator, Reviewer; authors follow assigned findings)

Reviewer owns findings, counts and exact-candidate verdict; author fixes/supplies counterevidence; Coordinator routes. Clean separate checkout, complete base-to-candidate diff (empty tree for root). Changed candidate requires fresh approval. Re-review original trigger, delta and full revised change against acceptance; focused checks only.

Verdicts: Changes requested (blocker), Verification pending (missing evidence), Escalated (developer decision), Approved (exact SHA, sufficient evidence, all findings disposed; blockers resolved or developer-accepted). Advisory needs disposition, not mandatory fix.

Initial finding count zero. Increment once only when reviewer assesses a submitted resolution and same issue persists (not intermediate edits, messages, waiting or missing evidence). Preserve IDs/counts across revisions/owners. After four unsuccessful resolutions, escalate before fifth; pause affected assignment/dependent approval, continue independent work. Developer receives ID/revision, expected/observed behaviour, impact, four attempts/results, recommendation and decision. Record direction under same ID. Only developer accepts limitations or changes requirements. Coordinator applies same policy to integration findings; Architect applies assigned plan iteration policy.
