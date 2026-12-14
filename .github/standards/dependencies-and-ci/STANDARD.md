---
id: "dependencies-and-ci"
title: "Dependencies and CI security"
description: "Keep builds reproducible and constrain workflow permissions."
applies_when: ["Changing dependencies", "Editing build scripts or CI workflows"]
related: ["agent-operation", "application-security", "review-and-handoff"]
references:
  [
    "https://docs.github.com/en/actions/reference/security/secure-use",
    "https://docs.npmjs.com/cli/v11/commands/npm-ci/",
  ]
---

# Dependencies and CI security

- Use the repository’s package manager, lockfile and supported toolchain. Use the package manager’s reproducible install mode in CI.
- Add a dependency when its benefit justifies its runtime and maintenance cost. Inspect both the manifest and lockfile diff for unintended changes.
- Give each CI job only the permissions it needs. Keep privileged credentials outside jobs that execute untrusted contributions.
- Pass untrusted workflow values as data. Avoid interpolating them into executable shell text.
- When adding or changing a third-party GitHub Action, pin it to a verified full commit SHA. Keep the corresponding release identifiable for updates.
