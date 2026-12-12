# Data Model: Typography authoring contract

**Status**: Component contract referenced by the owner-approved specification
and task set; see [approval](spec.md#approval). No database, persistence or mutable
application state. The [specification](spec.md#functional-requirements) owns
allowed mappings and behaviour; this model identifies the fields implementing
that contract rather than creating a second editable mapping table.

## TypographyProps

One author-supplied configuration renders one native text element.

| Field                        | Type/constraint and authoritative rule                                                                                                                                                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TypographyProps.variant`    | Optional closed variant union from spec FR-001; omitted means `body`. The removed `header-text` value is not accepted. The variant selects the existing size and preserved type treatment.                                                            |
| `TypographyProps.as`         | Optional closed native-element union from spec FR-002. When supplied it overrides only the default element; absent means the selected variant's element.                                                                                              |
| `TypographyProps.tone`       | Optional closed semantic-tone union from spec FR-003; omitted means `default`. Legacy names removed by FR-004 are not accepted.                                                                                                                       |
| `TypographyProps.align`      | Optional `left`, `center` or `right`, preserving the existing authoring set. FR-006 requires an explicit alignment utility for each supplied value and none when absent.                                                                              |
| `TypographyProps.class`      | Optional string, preserving the existing contract. Caller utilities override supported conflicts only in their breakpoint/state scope; independent properties survive, per FR-006.                                                                    |
| `TypographyProps.attributes` | Conceptual group, not a nested prop or new runtime object: the existing top-level `id`, `role`, `title`, `aria-hidden`, `aria-label`, `aria-labelledby`, `aria-describedby` fields retain their Qwik JSX types and forwarding behaviour under FR-006. |
| `TypographyProps.children`   | Conceptual projected content, supplied through Qwik's existing `Slot`, not a new explicit prop. Preserve order and content with no wrapper, per FR-002/FR-006. Surrounding content must remain valid for the chosen element.                          |

## Derived rendering

- The selected variant determines a default element and presentation.
- The optional `as` replaces that element without changing presentation.
- The selected tone determines the theme colour utility independently of size.
- Optional alignment and caller classes participate in the existing merge
  helper after the component defaults.
- Supported attributes and projected content belong to the resulting native
  element, not a second wrapper.

These are derived values, not additional user-controlled fields or persisted
state. The implementation should keep their maps exhaustive through TypeScript.
Unsupported literals are authoring errors; no silent runtime compatibility
fallback, coercion or untrusted-data parsing layer is introduced.

## Relationships and ownership

`TypographyProps.variant` references the existing font-size tokens in
`src/theme/fonts.css`; `TypographyProps.tone` references the semantic colour
tokens in `src/theme/theme.css`. The component owns its presentation/default
element maps, while each caller owns its contextual heading level and justified
custom treatment.

The [caller inventory](caller-inventory.md) is migration evidence, not production
data. There are no lifecycle transitions, migrations, backend contracts or
state machines for this feature.
