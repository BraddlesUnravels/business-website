---
id: "api-contracts"
title: "API contracts and validation"
description: "Validate external input and deliberately select public fields."
applies_when: ["Changing an endpoint", "Mapping request or response data"]
related: ["optional-values", "application-security", "database"]
references:
  [
    "https://www.rfc-editor.org/rfc/rfc9110",
    "https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html",
  ]
---

# API contracts and validation

- Identify the consumers and the owner of each request and response shape. Derive client types from the public contract. Explicitly select writable input fields and public response fields.
- Validate incoming shape, allowed values, meaningful bounds and domain relationships where data enters the system. A TypeScript type assertion cannot validate a request at runtime.
- Preserve documented field meanings, status codes, ordering, precision and error shapes. Keep units, leading-zero identifiers and timezone-sensitive values faithful to their contracts.
- Bound page sizes and validate filter and sort options. Define what the total counts, how results are ordered, and what callers receive for an empty or out-of-range page.
- Represent expected validation and domain outcomes according to the public contract. Return safe, stable details for unexpected failures and retain diagnostic context at the responsible server boundary.
- For a breaking change, identify affected consumers and provide a compatible transition or follow the repository’s versioning process.
