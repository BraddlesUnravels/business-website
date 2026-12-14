---
id: "typescript"
title: "TypeScript and module conventions"
description: "Make contracts explicit and keep local types easy to understand."
applies_when: ["Changing TypeScript code", "Designing types or module exports"]
related: ["optional-values", "api-contracts", "readability"]
references: ["https://www.typescriptlang.org/docs/handbook/2/narrowing.html"]
---

# TypeScript and module conventions

- Follow the repository’s strict TypeScript settings. Make public contracts explicit and allow straightforward local values to be inferred.
- Derive shared types from the contract that owns them. A database record, public API response and editable form may legitimately have different shapes.
- Use `unknown` for uncertain input and narrow it before use. Keep an unavoidable assertion local and identify the runtime guarantee that makes it valid. Validate external data before assigning it a trusted type.
- Prefer literal unions or shared constant values for closed application sets. Use a discriminated union when states carry different data or permit different actions. Keep independent conditions independent.
- Prefer named exports, type-only imports and public module entry points. Follow framework conventions for default exports and local conventions for function syntax, import order and filename casing.
- Prefer functions and plain objects for ordinary operations. Introduce a generic, class or shared abstraction when it expresses a concrete relationship or responsibility that makes the code easier to use.
