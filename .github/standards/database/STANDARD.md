---
id: "database"
title: "Queries, persistence and migrations"
description: "Protect stored invariants and verify changes against existing data."
applies_when:
  ["Changing queries", "Changing stored data, constraints or migrations"]
related: ["api-contracts", "async-and-reliability", "testing"]
references:
  [
    "https://www.postgresql.org/docs/current/ddl-constraints.html",
    "https://www.postgresql.org/docs/current/queries-limit.html",
    "https://www.postgresql.org/docs/current/tutorial-transactions.html",
  ]
---

# Queries, persistence and migrations

- Enforce durable invariants with appropriate keys, constraints or database policies. Keep application validation for useful feedback. A successful uniqueness lookup can become stale before a concurrent insert completes.
- Parameterise query values and map supported sort keys to known columns. Give paginated results a deterministic order with a unique tie-breaker where needed. Bound reads and avoid repeated queries per returned row.
- Use a transaction when related database changes must succeed together. Protect concurrent state transitions with an appropriate constraint, conditional write, lock or isolation level. Check the outcome of the write.
- If totals and rows must describe the same snapshot, choose a read strategy that provides that guarantee.
- Add a migration for a deployed schema change. Preserve applied migration history. Regenerate dependent types and schema snapshots through the repository’s commands.
- Verify the upgrade against representative existing data, including affected nulls, duplicates and legacy values. For overlapping application versions, add compatible structures, migrate callers and data, verify the result, then remove obsolete structures. Identify recovery steps before a destructive change.
