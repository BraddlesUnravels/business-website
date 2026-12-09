# UI Contract: Typography

**Status**: Contract referenced by the owner-approved specification and task
set; see [approval](../spec.md#approval). Local implementation was separately
authorised on 10 December 2026; see the
[work record](../../../.project/work-records/TY-003-coordinator.md).

**Boundary**: `Typography` exported from
`src/components/ui/typography.tsx`, consumed by this repository's Qwik JSX.
This is not an external package or HTTP API.

## Authoring inputs

The exact variant/default-element/size and tone/colour sets are authoritative
in [spec FR-001–FR-004](../spec.md#functional-requirements).
The [data model](../data-model.md#typographyprops) defines field ownership,
optionality and constraints.

| Use                                 | Required result                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Omit variant, tone and `as`         | A body paragraph with the default theme text tone.                                                                              |
| Select a variant only               | Its documented native element and existing type treatment.                                                                      |
| Supply `as`                         | That supported element with otherwise unchanged styling, attributes and content.                                                |
| Supply a semantic tone              | Its theme colour, independently of size and element choice.                                                                     |
| Supply alignment                    | Explicit alignment, including left inside a centred/right-aligned parent. Omission does not impose left alignment.              |
| Supply supported attributes/content | Forward onto/into the single resulting element without a wrapper or lost ARIA references.                                       |
| Supply custom classes               | Same-breakpoint/state supported conflicts resolve in favour of caller classes; unrelated properties and modifier scopes remain. |
| Supply removed/unsupported choices  | TypeScript rejects the JSX. No compatibility alias or success-shaped fallback.                                                  |

## Presentation invariants

Retain existing fluid theme sizes and each retained variant's weight, leading,
tracking, casing and font treatment. No new size scale, palette or fonts.
Heading-like appearance does not force heading semantics when `as` is supplied.
Generic caption/footnote variants do not imply `figcaption`, `sup` or `small`.

Custom size and colour utilities must coexist, including `text-caption` and
`text-foot-note`. Adding a caller colour must not discard the selected size.
Responsive/state utilities change only their intended scope; tests must account
for the merge helper's existing font-size/line-height conflict behaviour.

## Custom-class escape hatch

The owner explicitly requires class overrides for unique situations. Keep
the current optional string `class` prop and merge it after variant, tone
and alignment. A contextual exception must not require a new variant, tone,
size prop or wrapper just to customise presentation.

| Unique need                                               | Supported authoring example                                                          | Invariant                                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Heading-like paragraph with exceptional responsive sizing | `variant="heading-3" as="p" tone="brand" class="text-xl sm:text-2xl leading-snug"`   | Paragraph semantics and brand tone remain; caller size/leading apply in their respective scopes. |
| Alternate colour on hover only                            | `tone="soft" class="hover:text-brand-bright"`                                        | Soft at rest, brand-bright while hovered; size and other states remain unchanged.                |
| Bespoke text rhythm/wrapping                              | `variant="body-large" class="font-medium leading-snug tracking-tight wrap-anywhere"` | Selected size and tone remain while the named custom properties win.                             |
| Explicit caller alignment exception                       | `align="right" class="text-left md:text-right"`                                      | Caller base alignment wins at base; the responsive override remains responsive.                  |
| Custom caption size and colour together                   | `variant="body" class="text-caption text-accent"`                                    | Custom theme size and colour coexist; neither is mistaken for the other.                         |

These are illustrative prop combinations, not new required uses or typography
redesign. Existing arbitrary tracking/leading treatments may remain where
justified in the inventory; do not strip them during migration. Do not promise
resolution of every possible arbitrary CSS declaration: deterministic
precedence applies to supported conflicting utilities at the same scope.
Supported font-size utilities may also replace their associated leading;
declare intentional caller leading explicitly when it must survive a size
override, and test that combination.

Use the standard variant/tone rather than a class when it expresses the same
intended presentation. For a genuine exception, keep the minimum custom class
and its contextual rationale in the inventory. Neither the escape hatch nor a
test fixture authorises new global tokens or palette redesign.

## Consumer migration

The exhaustive [caller inventory](../caller-inventory.md) defines the migration
disposition of every source use. Existing native elements, content data,
routes, demo boundaries and media behaviour are not migration targets.

Legacy tone removal is coordinated with consumers in the same candidate.
Unchanged JSX still consumes the new default/muted roles and is part of the
colour/contrast review. No caller may rely on a parent colour that the component
then unintentionally replaces.

## Verification

Use the [quickstart](../quickstart.md) for commands, actual-page checks and
evidence. Component DOM/type tests establish the authoring/output contract;
browser tests establish computed stylesheet behaviour and real consumer
integration. Native DOM probes alone do not prove component output or caller
migration.
