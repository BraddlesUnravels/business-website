---
id: "optional-values"
title: "Undefined, null and omitted values"
description: "Prefer undefined internally and preserve meaningful absence at boundaries."
applies_when:
  [
    "Adding optional fields",
    "Mapping nullable data",
    "Implementing partial updates",
  ]
related: ["typescript", "api-contracts", "database", "ui-and-state"]
references:
  [
    "https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify",
    "https://www.rfc-editor.org/rfc/rfc7396",
    "https://react.dev/reference/react-dom/components/input",
  ]
---

# Undefined, null and omitted values

**Prefer `undefined` for an absent application-owned TypeScript value.** A lookup with no match may return `T | undefined`.

- Use `field?: T` when the property may be absent. Omit the key when constructing the object if its absence is intentional.
- Use `field: T | undefined` when the property must exist even when its value is absent. Respect the repository’s `exactOptionalPropertyTypes` setting.
- Preserve `null` when a database, API, library or domain contract gives it meaning. Normalise it at a named mapping boundary only when callers can safely discard the distinction.
- For partial updates, distinguish **omit**, **set** and **clear** before transforming the input. Follow the endpoint’s documented update semantics.
- Use `??` when `null` and `undefined` should receive the same fallback. Check explicitly when they mean different things. Preserve legitimate zero, false and empty-string values.

## Boundary examples

| Operation                                              | Expected behaviour                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| A search filter is absent                              | Omit the filter from the request object.                               |
| A partial update omits a nullable price                | Leave the price unchanged when the endpoint defines omission that way. |
| A caller explicitly clears the price                   | Send the clearing value defined by the endpoint, often `null`.         |
| A caller sets the price to `0`                         | Preserve zero through validation, persistence and the response.        |
| A JSON object contains `price: undefined`              | `JSON.stringify` omits the key.                                        |
| A JSON array contains `undefined`                      | `JSON.stringify` serialises that position as `null`.                   |
| A controlled React text input displays an absent value | Map the value to `''` at the input boundary.                           |
