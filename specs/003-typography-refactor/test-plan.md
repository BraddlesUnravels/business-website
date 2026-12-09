# Test Plan: Focused, durable Typography contracts

**Status**: Test design referenced by the specification and complete task set
approved by the owner on 2026-12-09; see [approval](spec.md#approval).
Tests were implemented and verified under the owner's 10 December 2026 local
execution authority; see the [work record](../../.project/work-records/TY-003-coordinator.md).
The following remains the authoritative focused regression design.

Prefer a small number of strong behavioural test families, not a test per
caller or a variant × element × tone × viewport Cartesian product. Extend
existing suites, reuse the existing tools and keep expectations independent of
production maps. The [quickstart](quickstart.md) owns commands and manual
acceptance evidence; this document owns automated test design.

## Small regression set

| ID / location                                  | Focused cases and assertions                                                                                                                                                                                                                                                                                                                                                                                                                          | Defect caught / durability boundary                                                                                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1 — `test/components/ui/typography.test.tsx`  | One table-driven default-mapping family for the 11 variants, plus omitted props. Check the native tag, projected content and the required size utility as a token, not the entire class string.                                                                                                                                                                                                                                                       | Incorrect defaults, lost content or size mapping. The small literal table represents the requested component contract; adding unrelated classes or changing page content/layout does not break it.                                                       |
| D2 — same file                                 | One override/forwarding family for the nine supported elements, with a representative variant/tone. Check the chosen native element, same size/tone tokens, child order, all seven supported attributes and no extra wrapper. Include inline span and paragraph uses.                                                                                                                                                                                 | Overrides accidentally affect presentation, attributes disappear or wrappers break semantics. Do not exercise every variant/tone combination: those maps are independent and covered by D1/D3.                                                           |
| D3 — same file                                 | One semantic-tone family for the nine tones and one omitted-tone case. Check the expected theme utility token. Pair caption and foot-note variants with representative default/custom colours and custom sizes in both override directions.                                                                                                                                                                                                           | Wrong tone assignment, missing `text-` prefix, or merge-helper confusion between custom sizes and colours. Do not assert hard-coded palette values or copy production maps into expected-result generation.                                              |
| D4 — same file                                 | A compact table of property-isolation cases: base size+colour replacement; responsive classes preserving base scope; state classes preserving non-state scope; explicit left/centre/right versus omitted alignment; conflicting caller alignment winning; a unique caller leading/tracking/layout treatment surviving alongside size/tone and an `as` override. Check only winning/retained tokens and relevant omissions.                            | Real precedence and explicit-left regressions, or losing the owner's required custom-class escape hatch. Use representative conflicts, not an inventory of Tailwind syntax or duplicate tests of the merge library in isolation.                         |
| C1 — `test/components/ui/typography.types.tsx` | Compile-only JSX cases for supported choices, new h4–h6 overrides and rejected `header-text`, each removed legacy tone and representative unsupported variant/tone/element/alignment values. Use a separate narrow `@ts-expect-error` per invalid expression.                                                                                                                                                                                         | Contract accidentally widens, aliases return or types hide errors. Derive the component's authoring type from the existing component if needed; do not export internal maps or add a runtime test merely to expose types.                                |
| R1 — existing consumer render suites           | Add only contextual assertions missing from current coverage: homepage proof values are paragraphs; media caption remains inside its existing figcaption with muted text; subsection bullets/steps explicitly use soft text. Reuse local fixtures/known data, preserve caption IDs/ARIA, and inspect footer assertions for the intentional tone change.                                                                                               | Integration regressions the isolated component cannot catch. Target each component's responsibility; do not assert all 64 uses, the complete site copy or total heading/link counts.                                                                     |
| B1 — `playwright/typography.pw.ts`             | One theme-propagation browser case. On actual homepage/footer/media Typography, override a small set of colour/size custom properties to independent test values and assert computed changes with other properties/semantics unchanged. Supplement unused tone roles/custom sizes with a small table of isolated native CSS probes for utilities whose component output D1/D3 already checks. Restore mutations between documents/cases.              | The component emits plausible classes but production CSS/token linkage fails. Theme palette/scale values can evolve without rewriting assertions. Clearly distinguish real-caller coverage from stylesheet probes; probes are not substitute components. |
| B2 — same file                                 | One precedence/reflow browser case at representative narrow/wide widths: keep real hero responsive sizes and paragraph proof semantics; exercise isolated emitted utility combinations for caption/foot-note size+colour coexistence, same-scope overrides, responsive/state boundaries and explicit-left/omitted alignment inside a right-aligned parent. Compare computed properties to independent token probes rather than fixed pixel baselines. | Class lists pass unit tests but computed styles conflict or modifiers leak. Check only relevant properties and intrinsic text bounds; no pixel snapshots or dependency on surrounding page order.                                                        |

These are **four component families, one type fixture, a few targeted consumer
assertions and two new browser cases**. Table rows may appear as separate
runner results; the goal is minimal independent behaviours, not a cosmetic
test-count target. Consolidate existing overlapping cases rather than retain
duplicate coverage. Existing broader browser suites remain intact.

## Durable expectations and locators

- Assert the public contract and user-visible result, not private record names,
  helpers, complete class strings, CSS serialization order or generated hashes.
- Use component-local render fixtures for semantic/attribute cases, so changing
  unrelated routes, homepage copy, project order or content length is harmless.
- In the browser prefer existing stable IDs, semantic roles and the video's
  `aria-describedby` relationship to its caption. Do not use marketing text,
  `.first()` on site-wide matches, array positions or `nth-child` as identity.
  If a representative real-caller assertion cannot be targeted unambiguously,
  add only a minimal stable ID on its owned native container (for example
  `id="hero-proof-points"` on the proof list), and record it in the inventory.
  Do not widen Typography's attribute API merely for tests.
- Compare theme-linked computed properties with independently selected values
  or a native reference using the authoritative CSS variable. Do not bake
  current hex values, fluid font-size pixels or all page styles into tests.
- Native probes must use literal utilities already emitted by the component
  or actual callers, including existing hero/card responsive/state modifiers.
  Do not assume test files are scanned, generate class names dynamically or
  change production CSS scanning for probe-only classes.
- For responsive/state conflicts, explicitly enter/leave the condition and
  assert unaffected properties as well as the changed one. Avoid sleeps;
  wait for fonts, locator readiness and computed-style conditions.
- Include at least one compound unique-treatment case from the UI contract's
  custom-class escape hatch: prove the override wins, unrelated properties
  survive, and changing `as` does not disable customisation. Do not demand
  that callers fit a standard variant when their context genuinely differs.
- Keep analytics stubbed and test demo values local. No network dependence on
  live services, clock-sensitive footer snapshots or third-party media timing.
- Do not add `test.each` rows merely to test TypeScript, browser inheritance
  or Tailwind itself: each row must protect this component's use of them.

## What stays manual or in existing suites

The every-caller inventory, every-route checks at 320/768/1280, before/after
screenshots and actual changed-pair contrast measurements are required
acceptance evidence, not a new screenshot-regression platform. Reuse current
navigation/media/reflow coverage instead of duplicating it in the new suite.
No new dependency, public fixture route, giant content snapshot, 64-use count
assertion, full DOM snapshot or exact image comparison is planned.

For contrast, measure current foreground/background combinations against the
standard threshold rather than a snapshot of a previous ratio. A planned
automated assertion must target a changed text/surface contract, not claim
that a few probes constitute a site-wide WCAG audit.

## Verification strength

Before fixes, demonstrate new focused checks fail for the relevant defects
(for example h4 authoring, legacy names still accepted, explicit left ignored,
or contextual caption colour masked). Existing already-correct behaviour
should stay passing. After the fix, run focused suites and required repository
gates. Review whether a test can pass with the corresponding behaviour broken;
strengthen the assertion if so, without adding an exhaustive combination grid.

Acceptance still needs the separate exact-candidate review specified by the
constitution. This document does not claim the tests have been implemented
or executed.
