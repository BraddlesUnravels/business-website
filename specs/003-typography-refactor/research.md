# Research: Semantic, theme-aligned Typography

**Date**: 2026-12-09 | **Status**: Planning evidence, not implementation approval.

Inspected source at `a929afb7c68201adb073abba005be950f885b086` with the
existing dirty documentation preserved. Research was local: current source,
configuration, installed dependency behaviour and the prior TY-003 architect
assessment. No dependency upgrade or external service is needed.

## 1. Keep the existing Qwik component shape

**Decision**: Retain `component$`, one native dynamic element, `Slot`, explicit
prop unions and exhaustive records in `src/components/ui/typography.tsx`.

**Rationale**: The component already separates variant styling, tone and default
element. The requested changes are bounded contract corrections, not a new
polymorphic UI library. The current supported attributes can be forwarded to
all nine proposed native text elements using Qwik's existing JSX types.

**Alternatives considered**: A generic intrinsic-element API would widen the
contract unnecessarily; variant-per-component exports and a new styling
dependency would add maintenance with no requirement.

## 2. Consume existing tokens and preserve non-size styling

**Decision**: Keep variant size classes backed by `src/theme/fonts.css`; replace
palette-specific tone classes with literal utilities backed by
`src/theme/theme.css`, exactly as specified in FR-001/FR-003. Remove the
`header-text` variant without deleting theme tokens.

**Rationale**: Existing theme values already supply the complete requested
scale and palette. Variant-specific leading and tracking differ from theme size
defaults; preserving them is an explicit requirement, not a reason to redesign
the type scale. `brand-bright` currently lacks the `text-` prefix in its tone
mapping, so the new semantic map must use the actual colour utility.

**Alternatives considered**: Hard-coded colours, new size props, font changes,
aliases for removed tones and replacing variant leading with theme leading
contradict the bounded specification.

## 3. Reuse the installed merge helper, backed by behaviour checks

**Decision**: Keep `src/lib/tw-merge.ts` and caller classes last. Do not change
its configuration unless a focused required case demonstrates a defect.

**Rationale**: Bun 1.4.5 successfully executed these probes against the installed
helper during planning:

| Inputs, in order                                                        | Actual merged output                         |
| ----------------------------------------------------------------------- | -------------------------------------------- |
| `text-caption`, `text-ink`                                              | `text-caption text-ink`                      |
| `text-foot-note`, `text-ink-muted`                                      | `text-foot-note text-ink-muted`              |
| `text-caption text-ink`, `text-lg text-accent`                          | `text-lg text-accent`                        |
| `text-base text-ink`, `text-caption`                                    | `text-ink text-caption`                      |
| `text-base text-ink`, `md:text-caption md:text-accent hover:text-brand` | All five classes retained with their scopes. |
| `text-base leading-7`, `text-xs`                                        | `text-xs`                                    |
| `text-foot-note text-ink leading-4`, `text-2xl text-brand`              | `text-2xl text-brand`                        |

The helper's existing `theme.text` registration correctly recognises custom
sizes in the tested installation. Importantly, size replacement can remove
leading as well. A raw class comparison or assumption that `leading-7` always
survives is insufficient for caller preservation.

**Alternatives considered**: Replacing the helper with string concatenation
would lose deterministic conflict resolution. Speculatively changing its
configuration for a different version's API would create unproven risk.

These are narrow dependency probes, not a passing feature test suite or proof
of browser-computed styles. Automated component/browser checks remain tasks.

## 4. Inventory effective colour, semantics and size at every caller

**Decision**: Plan all 64 source JSX uses across 15 files in
[caller-inventory.md](caller-inventory.md), including unchanged uses. Refresh
that inventory before implementation and account for any concurrent additions.

**Rationale**: Default/muted tones currently reference zinc rather than theme
ink roles. Child Typography foreground utilities also mask parent colours:
media captions, subsection bullets/steps and supporting-card action text are
concrete examples. Merely renaming two `emerald` props misses those effects.
Repeated mapped output is one source call site but requires representative
runtime coverage wherever it appears.

**Alternatives considered**: A broad native-text conversion, changing carousel
and button palettes, or restyling the retired homepage specification would
expand scope. Treat currently rendered homepage source as the baseline without
claiming retired 001 artifacts authorise new content.

## 5. Use existing test layers without production fixture routes

**Decision**: Unit-test the component contract, type-check valid/invalid authoring
cases, browser-check actual callers and theme-token propagation, and supplement
unused combinations with isolated DOM stylesheet probes.

**Rationale**: `vite.config.ts` runs Qwik/Vitest tests with CSS disabled, so DOM
class assertions cannot establish computed size/colour. `playwright.config.ts`
already builds and serves the production Bun application with safe demo values;
`playwright/support/test.ts` stubs analytics. A new `.pw.ts` suite is discovered
automatically. The existing TypeScript include covers tests and Playwright.
Native probes can verify CSS utilities that exhaustive component DOM tests
independently establish are emitted, without a new public test route or
cross-run generated fixture dependency.

**Alternatives considered**: Unit-only evidence misses stylesheet behaviour;
duplicating component rendering in browser JavaScript would not test Qwik;
adding production routes, dependencies or a second app is disproportionate.

**Owner refinement**: Prefer a few durable, focused tests over numerous tests
coupled to application changes. [test-plan.md](test-plan.md) therefore keeps
closed-contract tables and two new browser cases, reuses local consumer
fixtures, and avoids copy/class/pixel snapshots, fixed caller counts and
exhaustive combination grids. All-route visual and contrast review remains
acceptance evidence, not a new brittle snapshot system.

## 6. Preserve owner decisions and outstanding approval boundaries

**Decision at research time**: Draft the plan/tasks under the planning request.
Keep specification/design approval separate from implementation authority.

**Rationale**: Legacy-tone removal and `header-text` removal are confirmed.
The exact replacement mappings, intentional effective-colour changes and
bounded exception to 002 required owner approval before code changes; that
approval is now recorded for the specification and all tasks in
[spec.md](spec.md#approval). Explicit implementation authority remains separate.
The current 002 tasks are checked while their introductory status still
mentions pending evidence; 003 must not silently resolve that discrepancy
or inherit testing waivers.

**Alternatives considered**: Blocking requested drafting on earlier
specification-only wording would ignore the new request; treating a request
for documents as implementation approval would exceed it.
