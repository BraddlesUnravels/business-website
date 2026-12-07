---
id: "testing"
title: "Test design and regression coverage"
description: "Choose the lowest layer that can prove the observable behaviour."
applies_when:
  ["Adding tests", "Fixing defects", "Selecting verification for a change"]
related: ["review-and-handoff"]
references: ["https://playwright.dev/docs/best-practices"]
---

# Test design and regression coverage

## Select the verification layer

| Behaviour changed                              | Evidence to obtain                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| Pure decision or transformation                | Focused success, failure and boundary cases.                                |
| Request or response contract                   | Exercise the public boundary. Assert status, fields and meaningful absence. |
| Query, constraint or migration                 | Use the real database engine. Verify stored outcomes or the upgrade path.   |
| Authorisation                                  | Exercise allowed and denied cases. Verify denied writes leave data intact.  |
| Retry, concurrency or partial failure          | Trigger the condition and assert the final durable state.                   |
| Keyboard, focus, navigation or timing          | Exercise the interaction in a browser and assert what the user experiences. |
| Proxy, headers, caching or container behaviour | Call the built runtime through the relevant network entry point.            |

## Write and run the tests

- Choose cases by risk and existing coverage. Use behaviour-focused names. Prefer `should <behaviour>` for new suites unless local conventions differ.
- Prefer semantic locators and stable structure (`getByRole`, associated labels, landmarks, and intentional IDs) over selecting elements by incidental copy or ordinal position, such as `getByText("...").first()`. Assert exact wording only when the wording itself is an approved contract; keep those content checks separate from interaction targeting and derive expected copy independently from its approved source.
- Use deterministic, isolated fixtures. Control time where relevant, restore mocks and globals, and clean up resources owned by the test.
- Derive expected results independently of production logic. For example, check a paginated response against known ordered identifiers or an independent query.
- Prefer real, inexpensive dependencies. Stub external or nondeterministic services where needed. Assert interactions when the interaction itself is part of the contract.
- For a defect, capture the triggering sequence. Where practical, demonstrate the regression check failing before the fix and passing afterward. Recheck the original user path when timing, rendering or integration contributed.
- Investigate intermittent failures before adding waits, retries or skips. Change an expectation when the contract changed or the previous assertion was demonstrably wrong. Inspect regenerated snapshots before accepting them.
