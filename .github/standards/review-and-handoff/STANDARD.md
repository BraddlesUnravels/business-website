---
id: "review-and-handoff"
title: "Code review and handoff"
description: "Tie findings, verification and handoff to the change actually reviewed."
applies_when:
  [
    "Reviewing a candidate",
    "Reporting verification",
    "Handing off completed work",
  ]
related: ["readability", "testing", "agent-operation", "review-iteration"]
references:
  ["https://google.github.io/eng-practices/review/reviewer/looking-for.html"]
---

# Code review and handoff

- Establish the review target and base. Read the agreed diff and trace changed behaviour through its callers. Assess correctness, access, compatibility, failure paths, readability and verification in proportion to the change.
- Give each finding a location, triggering condition, consequence and correction. For readability findings, identify the decision, side effect or error path a maintainer would struggle to trace. Distinguish blocking findings from optional improvements.
- Follow the [programmer and reviewer iteration standard](../review-iteration/STANDARD.md) to resolve findings and obtain approval.
- Run focused checks while iterating and the repository’s required integrated checks at handoff. If the candidate changes, reassess affected evidence and follow the repository’s re-review process.
- Report the observable outcome, commands actually run, results and material gaps. Distinguish automated evidence from manual observations.
- Identify the reviewed revision when approval attaches to a commit. State which check was skipped, unavailable or incomplete and what remains unverified.
