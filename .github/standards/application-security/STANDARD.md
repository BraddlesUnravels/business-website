---
id: "application-security"
title: "Application security and logging"
description: "Enforce access at trusted boundaries and protect sensitive data."
applies_when:
  [
    "Changing access control",
    "Handling sensitive or untrusted data",
    "Changing logs",
  ]
related: ["api-contracts", "database", "testing"]
references:
  [
    "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
    "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html",
    "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
  ]
---

# Application security and logging

- Enforce access on every protected operation. Resolve identity and role from trusted state. Check the requested action against the specific resource, tenant or owner, including alternate entry points.
- Preserve database policies where they form part of the access model. Derive ownership from the authenticated caller and scope reads and writes accordingly.
- Parameterise database values and pass process arguments through structured APIs. Use framework escaping for displayed text and appropriate sanitisation for explicitly supported rich content.
- Keep credentials, session values, sensitive payloads and privileged clients out of browser bundles, logs, fixtures, screenshots and review messages.
- Log unexpected failures at the boundary responsible for handling them. Preserve required audit events separately, including handled access denials or privileged changes where the application’s policy requires them.
- Record enough context to investigate an event while minimising sensitive data. Return safe, stable error details to callers.
