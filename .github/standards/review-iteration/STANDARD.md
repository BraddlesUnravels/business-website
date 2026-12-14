---
id: "review-iteration"
title: "Programmer and reviewer iteration"
description: "Resolve review findings independently and escalate persistent issues to the developer."
applies_when:
  [
    "Implementing an assigned change with agents",
    "Re-reviewing a proposed resolution",
    "Escalating an unresolved finding",
  ]
related: ["review-and-handoff", "testing", "agent-operation"]
---

# Programmer and reviewer iteration

## Review loop

1. **Programmer:** Implement the change, run focused checks and submit the candidate revision with the acceptance criteria and results.
2. **Independent reviewer:** Review that revision. Give each issue a stable ID, the observed behaviour and the evidence that would establish resolution. If the first review finds no issues and the acceptance criteria are met, approve the revision.
3. **Programmer:** For each open ID, submit a fix or evidence addressing the finding. Record the revision, what changed and the focused check result in the repository’s shared review record.
4. **Reviewer:** Verify each response against the agreed behaviour. Close the finding with evidence, or keep it open and explain what still fails. Check the revised diff for regressions. Repeat while issues remain open, subject to the escalation rule below.
5. **Handoff:** Approve the exact candidate when every issue has a recorded resolution and the required focused checks pass. A style suggestion can be recorded separately as optional. If integration or final CI exposes a defect, return it to its owner and review the revised candidate.

## Count attempts per issue

One attempt is one proposed resolution for an existing finding followed by the reviewer’s verdict. The initial finding starts at zero. Intermediate edits, messages and repeated test runs do not increment the count. A batch can address several findings in one review; each receives its own verdict. Preserve the count for the same unresolved issue across revisions, renames and agent handoffs.

**Escalate immediately after the fourth unsuccessful attempt on the same issue.** This implements “more than three attempts.” If attempt four resolves it, close it normally. If it remains open, pause work on that issue before attempting a fifth fix. Dependent approval remains blocked while the developer decides. Unrelated work may continue.

## Developer escalation

Use the repository’s normal developer handoff channel. Include:

- The finding ID, affected location and current candidate revision.
- The expected behaviour, observed behaviour and impact.
- One line per attempt covering the proposed resolution, check performed and reviewer’s reason for keeping it open.
- What remains uncertain or disputed, the programmer’s recommendation and the specific decision or information needed.

Record the developer’s direction under the same ID. If a change is requested, resume implementation and independent verification. If the developer changes the requirement or explicitly accepts a limitation, record that decision as the disposition before handoff.
