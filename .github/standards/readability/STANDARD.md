---
id: "readability"
title: "Implementation and readability"
description: "Keep the main flow visible and extract code by responsibility."
applies_when:
  ["Writing application code", "Refactoring an existing implementation"]
related: ["typescript", "review-and-handoff"]
references:
  ["https://google.github.io/eng-practices/review/reviewer/looking-for.html"]
---

# Implementation and readability

- Start at the entry point through which the user or caller reaches the behaviour. Read the affected implementation, callers, tests and neighbouring modules before choosing a design.
- Show the main flow in execution order. A handler should reveal who can act, what input is valid, what changes and what comes back. A page should reveal its major sections in display order.
- Extract a function, hook or component when its name explains a domain operation, isolates a side effect, removes meaningful duplication or gives a rule an independently testable home.
- Keep a straightforward step inline when a helper would add a file jump without clarifying the operation. Function length alone is insufficient reason to extract it.
- Prefer domain names, guard clauses and early returns. Use a ternary for a simple two-way choice. Use explicit branches or a named predicate when several conditions compete. Replace ambiguous boolean arguments with a named option or clearer operation.
- Make the smallest complete change. Follow it through affected callers, tests and documentation. Preserve behaviour outside the requested scope. Keep demonstration-specific data in fixtures unless it represents a genuine domain rule.
- Comment beside an invariant, edge case or framework workaround that a maintainer might otherwise remove. Let the repository formatter handle mechanical style.
