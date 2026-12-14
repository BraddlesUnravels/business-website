---
name: start-assignment
description: Begin or resume an agent assignment by reading its brief in .project/assignments first, then searching .project/work-records for relevant changes to its dependencies, shared contracts and interfaces before editing.
---

# Start an assignment

## 1. Read the assignment first

Use the consuming project's shared root agreed with the coordinator. Open the assigned brief under `.project/assignments/`. If given only an ID, use a filename or exact-ID search within that directory to resolve the brief. If it is missing, ambiguous, or belongs to another owner, ensure the work-records directory exists as described below, then request the correct ID or path. Defer the history search and implementation until you have read the brief. The coordinator can create a new authorised brief under `.project/assignments/`, creating its parents if needed.

Extract the assignment ID, producer and consumer assignments, owned paths, contract and interface names, acceptance cases and base revision. Use exact identifiers from the brief. If it uses prose, inspect just the cited entry point or shared type to identify the contract. For a resumed assignment, include the previous handoff ID, known renames and any changed scope.

## 2. Always check the work records

Locate `.project/work-records/` at the same shared root, including when implementing in a separate worktree. If absent, create it and its missing parent, e.g. `mkdir -p -- .project/work-records` from that root. An empty directory is a valid result. If the directory is unreadable, an expected directory is a file, or a read-only role cannot create it, tell the coordinator what access or creation is needed. Keep “lookup incomplete” distinct from “no relevant records”.

Search filenames and metadata before opening record bodies. Search for the current assignment ID, dependency IDs and any shared contract/interface regardless of its author. Include known former names and specific shared file paths when useful. Use the repository's search tool or this example from the shared root, replacing the illustrative values.

```sh
rg --hidden --no-ignore --files-with-matches --fixed-strings --line-regexp \
  -e '  - assignment:UI-08' \
  -e '  - assignment:API-17' \
  -e '  - contract:rpc/orders.list' \
  -e '  - contract:type/OrderListInput' \
  -e '  - path:src/shared/orders.ts' \
  --glob '*.md' -- .project/work-records
```

With an editor search, use the same literal keys and folder filter. When a brief gives an explicit record reference, open it. For older records with different metadata, use a targeted literal search for the exact public symbol, route, table or prior name and inspect matching lines first. General terms such as “frontend” or a common parent directory are insufficient evidence of overlap. A no-match result after the relevant searches is sufficient. Proceed with the assignment and current code.

## 3. Apply relevant findings

- Inspect the headers of the matches. Open the bodies that share an interface, name this assignment as affected, or contain a prerequisite decision it relies on. Skip unrelated work from the same upstream assignment. For a matching record, search for the exact line `  - replaces:<record-id>` and follow applicable replacements, including across renames. Stop on repeated IDs.
- Compare the recorded behaviour, decision source, outstanding action and referenced revision with the brief and the current implementation. Distinguish a proposed or branch-only change from behaviour present at the assignment base. A newer date alone does not establish which contract applies.
- Carry forward a short note in the assigned scratchpad or start handoff with **assignment ID · relevant record IDs or none found · contract implications · action or blocker**. For conflicting decisions, identify the records, interface, affected acceptance case and question for the coordinator. Hold the affected edit while independent work proceeds.
- Repeat the targeted search if the coordinator changes the scope or a producer sends a new handoff. Preserve existing scratchpad ownership and use the coordinator's handoff route.
