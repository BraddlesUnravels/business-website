# Implementation Plan: Semantic, theme-aligned Typography

**Branch**: `refactor/typography-component` | **Date**: 2026-12-09

**Input**: [spec.md](spec.md), owner-approved revision 3.

**Status**: Delivery design for the specification and all tasks approved by the
owner on 9 December 2026; see [approval](spec.md#approval). The documented tone
mappings, colour ledger and bounded exception to the theme feature are
included. Explicit implementation authority was subsequently granted on
10 December 2026 by the owner's request to complete the typography work; no
commits or publication are authorised.

## Summary

Refine the existing Qwik Typography component, rather than replace it: remove
`header-text`, retain the other variant presentations and their documented
default elements, extend optional semantic overrides, consume semantic theme
colours and honour explicit alignment and caller-class precedence.

Migrate **all 64 source call sites in 15 files**, including callers that only
need redundant overrides removed or no source edit. The per-use decisions,
retained custom styling and intentional colour changes are in the
[caller inventory](caller-inventory.md). Treat that inventory as part of this
plan, not optional follow-up work.

## Technical Context

| Area          | Inspected baseline and design                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Toolchain     | Bun 1.4.5, matching `package.json`'s `bun@1.4.5`; strict TypeScript (`^6.0.2` declared).                                                  |
| Dependencies  | Qwik/Qwik City 1.20.4, Tailwind CSS `^4.3.5`, tailwind-merge `^3.7.3`; reuse installed dependencies without manifest or lockfile changes. |
| Rendering     | Existing server-rendered Qwik component with one dynamic native element and `Slot`; retain resumability and attribute forwarding.         |
| Storage/state | None. No persistence, loaders, client signals or new service.                                                                             |
| Theme owners  | `src/theme/fonts.css` owns fluid sizes/fonts; `src/theme/theme.css` owns semantic colours. Neither file needs modification.               |
| Verification  | Existing Vitest/Qwik DOM tests; TypeScript checked authoring fixtures; Playwright Chromium against the production Bun server.             |
| Platform      | Existing responsive web application and Bun runtime; no deployment change.                                                                |
| Performance   | Preserve one-element output and existing loading; add no client interaction, wrappers, fonts or dependencies. No new numerical budget.    |
| Scope         | One component, its caller migrations and focused tests. No new route, content edits, palette changes or native-element conversion sweep.  |

Baseline inspected at HEAD `a929afb7c68201adb073abba005be950f885b086`,
with pre-existing dirty TY-003 records and a dirty 002 task file preserved.
Spec Kit resolves `specs/002-typography-refactor` through the ignored local
selector; its setup JSON reports the feature identifier as `BRANCH`, while the
actual Git branch remains `refactor/typography-component`. Neither setup nor
this plan creates a branch.

## Constitution Check

Constitution 1.0.0 is owner-ratified. Detailed standards retain their separately
stated proposed status; follow the repository's applicable workflow and
TypeScript, UI, testing and agent-operation guidance consistently with it.

| Principle                        | Pre-design assessment                                                        | Post-design assessment                                                                                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I–II: purpose and evidence       | Preserve public wording, destinations and business identity.                 | PASS: inventory concerns presentation and semantics only; no copy or historical claim changes.                                                                                               |
| III: specification and authority | At planning time, specification and design were drafts.                      | PASS: specification and delivery tasks approved 9 December 2026; local implementation authorised 10 December. Candidate and ownership checks passed at HEAD 62c2104; see TY-003 work record. |
| IV: simplicity                   | Existing component and merge helper already provide the right structure.     | PASS: typed maps, existing helper and local caller edits; no generic polymorphic framework or compatibility layer.                                                                           |
| V: contracts and ownership       | Theme tokens and strict TypeScript remain authoritative.                     | PASS: [data model](data-model.md) and [UI contract](contracts/typography.md) reference spec mappings; no copied palette, separate size prop or state.                                        |
| VI: accessibility/performance    | Preserve heading context, inline semantics, fluid sizes and variant details. | PASS in design: effective-colour inventory, all-route reflow, computed-style and contrast checks required before acceptance. Runtime evidence is not yet obtained.                           |
| VII: isolation/authority         | Business repository, branch and remote inspected.                            | PASS: local documentation only; preserve concurrent work. No push, merge, release, infrastructure or employment-portfolio work.                                                              |
| VIII: verification               | Existing DOM tests cannot prove computed CSS alone.                          | PASS in design: separate unit/type/browser layers, baseline comparison, full CI and separate exact-candidate review are explicit tasks. No inherited testing waiver.                         |

No constitutional exception is proposed. Design approval is not execution
authority or permission to work around the constitution. The theme task file
currently has all tasks checked but its status prose still describes pending
verification. Do not reconcile it here or declare the theme feature accepted:
confirm the applicable candidate and overlapping ownership before
implementation.

## Project Structure

```text
specs/002-typography-refactor/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── caller-inventory.md
├── test-plan.md
├── quickstart.md
├── contracts/typography.md
├── tasks.md
└── checklists/requirements.md

src/components/
├── ui/typography.tsx
├── ui/home-page-header.tsx
├── ui/homepage/sections.tsx
├── ui/section-heading.tsx
├── ui/media-player.tsx
├── ui/project-display/             # Five inventoried caller files
├── ui/project-page/                # Five inventoried caller files
└── layout/site-footer.tsx
src/lib/tw-merge.ts                 # Reuse; edit only for demonstrated defect
src/theme/{fonts,theme}.css         # Read-only authorities
test/components/ui/typography.test.tsx
test/components/ui/typography.types.tsx  # Proposed compile-only contract cases
test/components/ui/{homepage,media-player}.test.tsx
test/components/ui/project-page/project-page.test.tsx
test/components/layout/site-footer.test.tsx
playwright/typography.pw.ts         # Proposed focused browser coverage
playwright/theme-foundation.pw.ts   # Inspect coupled token assertions
playwright/{home,projects,media,theme-layout,theme-reflow}.pw.ts
```

Keep the current single-application layout. The five project-display callers
are feature-card, project-card, feature-list, experience-list and stat-card;
the five project-page callers are header, section, technologies, reflection
and related-links. Do not create model/service/controller layers.

## Phase 0: Research

[research.md](research.md) records the verified design choices. No technical
unknown prevents drafting. In particular, the installed merge helper already
distinguishes custom size utilities from colours, but a later size utility can
also remove an earlier leading utility. Migration decisions must compare
effective merged styles, not merely delete apparently redundant strings.

## Phase 1: Component and Caller Design

### Component

Keep explicit closed unions and exhaustive records in
`src/components/ui/typography.tsx`. Apply the exact variant, element and tone
sets from the spec; use literal Tailwind classes so the production scanner
can discover every supported style.

Keep the resolution order: selected variant/default, selected tone/default,
optional explicit alignment, caller classes last. Resolve the native element
independently using `as` before the variant default. Add `text-left` for explicit
left alignment and no alignment class when omitted. Preserve the supported
attribute boundary and `Slot`, with no new wrapper or unsafe prop casts.

The owner explicitly reaffirmed class overrides for unique situations.
`class` remains a supported first-class escape hatch, not a deprecated
workaround or a signal to add more component props. Prefer standard variants
and tones when equivalent; retain custom responsive sizing, scoped colours,
leading/tracking/weight and layout when context needs them. Use the
[customisation contract](contracts/typography.md#custom-class-escape-hatch)
and D3/D4/B2 tests to protect override precedence and property isolation.

Retain every remaining variant's weight, leading, tracking, casing and font
treatment. Drop only the `header-text` contract entry: leave the theme's
`--text-header` token and merge-helper registration alone because removing a
component variant does not authorise theme cleanup.

### Caller migration

Execute the [complete inventory](caller-inventory.md) by file ownership.
Remove `as` only when it matches the selected variant's default. Prefer the
matching standard size/tone while retaining deliberate line-height, tracking,
weight, layout and nested text treatments. Use contextual overrides for proof
points, supporting-project headings, metric values and inline bullets.

Explicitly repair masked contextual colours in media captions and project
subsection bullets/steps. The supporting-card action has the same inheritance
issue with an accent-coloured parent; record that approved effective-colour
correction rather than silently presenting it as unchanged styling.
Do not recolour native action controls or carousel controls as a side effect.

Changing the component's default, muted and accent palette assignments is
intentional and affects even unchanged callers. All such changes are listed
in the inventory's colour ledger and require actual-surface contrast evidence.
An inaccessible pair blocks affected acceptance; do not redesign tokens to
make a test pass without returning to the owner.

### Verification design

The owner's follow-up requires durable, focused tests rather than numerous
application-coupled checks. [test-plan.md](test-plan.md) defines four component
test families, one compile-only fixture, a few consumer assertions and two new
browser cases. Use tables for closed contract sets, not a Cartesian product.
Keep broad screenshot/all-route inspection as acceptance evidence, not a new
snapshot suite.

| Layer                    | Evidence and ownership                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Component DOM            | Extend `test/components/ui/typography.test.tsx` with independently defined expected mappings, defaults, all nine overrides, slot/no-wrapper output, every supported attribute, alignment and merge-precedence cases. Do not import production maps to generate expected results.                                                                                                                                                                         |
| Authoring types          | Add `test/components/ui/typography.types.tsx`, included by existing `tsconfig.json`, with valid JSX and narrowly scoped `@ts-expect-error` cases for removed/unsupported choices. It is not a runtime test or new public export requirement.                                                                                                                                                                                                             |
| Caller render            | Add only missing focused assertions for proof paragraphs, caption relationships and soft bullet/step text in existing suites; inspect coupled footer expectations. Preserve valid assertions; do not snapshot page copy or test every caller separately.                                                                                                                                                                                                 |
| Built CSS                | Add `playwright/typography.pw.ts`, importing `./support/test` to stub analytics. Exercise actual rendered Typography on existing pages for heading/proof semantics, responsive overrides, contextual colours and token mutation. Complement unit-verified class outputs with isolated native DOM probes for unused tone/size/alignment combinations; these prove stylesheet semantics, not component rendering, and must not replace real-caller checks. |
| Responsive/accessibility | Every affected route at 320, 768 and 1280 CSS pixels, with screenshots, overflow/clipping/overlap inspection, text/background contrast and original keyboard/link/media paths. Check the deliberately desktop-only metrics at 1280.                                                                                                                                                                                                                      |
| Acceptance               | Focused checks, `bun run ci`, diff review and a separate review of the exact candidate, with PASS/FAIL/NOT RUN and baseline versus new failures.                                                                                                                                                                                                                                                                                                         |

Probe sizes and colours separately and together. Change CSS custom properties
only in an isolated browser document and restore them or reload afterwards.
Compare against independently chosen test values, including custom caption and
foot-note sizes; merely finding a class in HTML cannot prove the intended CSS.
Browser probes for base/responsive/state precedence must preserve unrelated
properties. Do not add a public fixture route or change rendering architecture.
Avoid exact class strings, fixed palette/font-size values, whole-page snapshots
and assertions on the inventory count. Use semantic relationships/stable IDs;
add a minimal native-container ID only if a real-caller check needs one.
Probe utilities, including responsive/state modifiers, must already be emitted
from literal component or caller classes in the production build. Use existing
hero/card modifier utilities rather than assume Playwright files are scanned
or dynamically assembled class names produce CSS. Confirm the rules exist;
do not alter production CSS scanning merely to support test probes.

## Delivery and Approval

Use the [quickstart](quickstart.md) for executable commands and evidence, and
[tasks.md](tasks.md) for ordered work. The first demonstrable increment is US1's
default mapping, not a release. All stories, callers and required checks must
be complete for feature acceptance.

Specification and task approval, including the referenced design decisions,
is recorded in [spec.md](spec.md#approval). Before code changes, obtain explicit
implementation authority and record the exact 002/base candidate.
No implementation or runtime acceptance is claimed by this document.
