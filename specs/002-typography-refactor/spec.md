# Feature Specification: Semantic, theme-aligned Typography

**Feature Branch**: `refactor/typography-component` (existing branch; no new branch)

**Created**: 2026-12-09

**Status**: Owner-approved revision 3, 9 December 2026, incorporating architect
assessment TY-A01–TY-A03 and the completed planning artifacts. The owner
authorised local implementation on 10 December 2026 by requesting completion of
the typography work. Commits, push, merge, publication and release remain
unauthorised.

**Input**: Refactor Typography so that variants map to the correct elements,
with `as` as an optional override when needed, and let the component handle
text sizing and colour tone using the theme tokens.

## Approval

On 9 December 2026 the owner directed: "please approve the spec and all tasks".
This records owner approval of this specification and the complete
[T001–T025 task set](tasks.md), with the referenced [plan](plan.md),
[caller migration and colour ledger](caller-inventory.md) and
[focused test design](test-plan.md) as their delivery basis.

Approval includes the documented semantic tone mappings, all-caller migration,
retained custom-class escape hatch and a bounded exception to the approved
theme feature's typography-preservation boundary. It does not declare the theme
feature complete, waive
verification, mark tasks complete or grant implementation/integration/release
authority. Explicit implementation authority and candidate/ownership checks
remain required before code changes.

The subsequent request to complete the approved typography work authorises
local execution of the task set. Candidate and ownership checks, verification
and acceptance evidence are recorded in
[TY-003-coordinator.md](../../.project/work-records/TY-003-coordinator.md).
This does not grant integration or release authority or declare the theme
feature accepted.

## Clarifications

### Session 2026-12-09

- Owner confirmed that legacy tones can be dropped. No compatibility aliases
  are required; affected repository callers must be updated. This confirms
  removal; at that stage it did not approve the entire draft or implementation.
- Owner directed removal of the unused `header-text` variant entirely,
  rather than changing its default element. No compatibility alias is required.
- Owner subsequently requested the remaining plan, quickstart and tasks,
  explicitly including changes required at every caller and a small set of
  durable, focused tests resilient to unrelated application changes. See
  [caller inventory](caller-inventory.md) and [test plan](test-plan.md);
  at that stage this did not approve the remaining semantic colour decisions.
- Owner reaffirmed that custom `class` overrides must remain available for
  unique situations, including the scoped precedence and retained exceptional
  presentation already required by FR-006/FR-007.
- Owner subsequently approved the specification and all tasks, as recorded
  in [Approval](#approval); execution authority remains separate.

## User Scenarios & Testing

### User Story 1 - Use meaningful defaults (Priority: P1)

An author selects a text variant and gets its documented default element,
without repeating that element at every use. Visitors and assistive
technologies encounter meaningful headings and readable text.

**Why this priority**: Appearance alone must not determine an incorrect
document outline or force unnecessary overrides.

**Independent Test**: Render every variant without an override and compare
the resulting element with the mapping in FR-001, including omitted options.

**Acceptance Scenarios**:

1. **Given** a variant from FR-001, **When** no `as` is supplied, **Then**
   exactly its mapped element contains the supplied content.
2. **Given** no variant, tone or element override, **When** text is rendered,
   **Then** it is a body paragraph using the default text tone.

### User Story 2 - Override semantics without changing presentation (Priority: P1)

An author can use a heading appearance for a non-heading value, or match a
heading's level to its surrounding document, without rebuilding its styling.

**Why this priority**: A reusable text style cannot know the surrounding
document hierarchy or whether its content is inline.

**Independent Test**: Render the same variant with and without supported
element overrides and compare its appearance, content and attributes.

**Acceptance Scenarios**:

1. **Given** `heading-3` text used for a proof-point value, **When** `as="p"`
   is supplied, **Then** a paragraph retains that variant's presentation.
2. **Given** a nested section requiring a fourth-level heading, **When**
   `as="h4"` is supplied, **Then** the result is that native heading without
   a size or tone change.
3. **Given** body text inside a paragraph, **When** `as="span"` is supplied,
   **Then** inline text is rendered without nesting another paragraph.
4. **Given** supported identification and accessibility attributes, **When**
   the element is overridden, **Then** those attributes remain on the
   resulting text element, without an extra wrapper.

### User Story 3 - Choose theme-aligned presentation (Priority: P1)

An author chooses a standard variant and colour tone instead of repeating
size and colour utilities. Visitors see the existing fluid type scale and
the current site's semantic colour palette.

**Why this priority**: Typography should consume the design system rather
than maintain a competing palette or size scale.

**Independent Test**: Inspect representative text at narrow and wide
viewports, and change a theme token in an isolated test to confirm all
corresponding text follows it without caller changes.

**Acceptance Scenarios**:

1. **Given** each standard variant, **When** no custom size is supplied,
   **Then** its size follows the corresponding existing theme size in FR-001.
2. **Given** each supported tone, **When** no custom colour is supplied,
   **Then** the resulting text follows the theme role in FR-003.
3. **Given** an element override, **When** variant or tone changes, **Then**
   the chosen element remains unchanged.
4. **Given** a necessary custom responsive size or colour, **When** the
   caller supplies a conflicting custom class, **Then** that explicit class
   wins for its property within the same breakpoint and state, without
   removing unrelated component styling.
5. **Given** a media caption intended to be muted or project bullets intended
   to use soft text, **When** their containing element supplies that colour,
   **Then** the Typography text has the intended effective colour rather than
   accidentally replacing it with the default foreground.
6. **Given** a proof-point value styled like a heading, **When** callers are
   migrated, **Then** it remains a paragraph and keeps its deliberate
   responsive styling and theme colour.

### Edge Cases

- Both `display` and `heading-1` default to `h1`; authors remain responsible
  for using the appropriate heading hierarchy and contextual overrides.
- `caption` is generic caption text, not automatically a figure caption;
  using it must not produce an invalid standalone `figcaption`. Footnotes
  are not automatically `sup` or `small`.
- The removed `header-text` variant is unsupported, not an alias for body
  or heading text.
- Absent optional choices use defaults. Unsupported variants, tones and
  elements must be rejected by the authoring contract, not silently mapped
  to unrelated styles.
- An override does not validate arbitrary child content or repair its
  surrounding document. Callers must avoid invalid nesting.
- Size and colour options must remain independent despite both being text
  styling; resolving one must not discard the other.
- A colour role can be suitable on one surface but not another.
  In particular, `on-brand` is for brand-coloured surfaces, not dark canvas.

## Requirements

### Functional Requirements

- **FR-001**: Remove the unused `header-text` variant entirely, without a
  compatibility alias. Retain the remaining 11 variants, with the following
  exhaustive default-element and theme-size mapping. `variant` is the
  standard sizing choice; a separate size option is not required.

  | Variant      | Default element | Existing theme size |
  | ------------ | --------------- | ------------------- |
  | `display`    | `h1`            | `7xl`               |
  | `heading-1`  | `h1`            | `5xl`               |
  | `heading-2`  | `h2`            | `4xl`               |
  | `heading-3`  | `h3`            | `2xl`               |
  | `body-large` | `p`             | `xl`                |
  | `body`       | `p`             | `base`              |
  | `small`      | `p`             | `sm`                |
  | `eyebrow`    | `span`          | `sm`                |
  | `x-small`    | `span`          | `xs`                |
  | `caption`    | `span`          | `caption`           |
  | `foot-note`  | `span`          | `foot-note`         |

- **FR-002**: `as` MUST be optional and take precedence over the default
  mapping. Support `h1` through `h6`, `p`, `span` and `div`. Changing only
  `as` MUST NOT change the variant, size, tone or supplied content. Without
  a variant, use `body`; without a tone, use `default`.
- **FR-003**: Offer the following semantic tones backed by the existing
  theme roles. No standard tone may use a separate hard-coded palette.

  | Tone           | Existing theme colour role |
  | -------------- | -------------------------- |
  | `default`      | `ink`                      |
  | `soft`         | `ink-soft`                 |
  | `muted`        | `ink-muted`                |
  | `accent`       | `accent`                   |
  | `brand`        | `brand`                    |
  | `brand-muted`  | `brand-muted`              |
  | `brand-bright` | `brand-bright`             |
  | `success`      | `success`                  |
  | `on-brand`     | `ink-on-brand`             |

- **FR-004**: Remove the legacy colour-specific or secondary-brand tone
  names from the supported contract, migrating all repository callers in
  the same change: `emerald` to `success`, and `teal`, `brand-sec` and
  `brand-sec-bright` to `accent`. This is a deliberate move to theme roles,
  not a requirement to preserve the old palette.
- **FR-005**: Consume the existing fluid theme sizes without introducing
  new size values, changing theme token values or changing font families.
  Preserve each variant's existing weight, line-height, tracking and casing;
  replacing those with different theme line-heights is outside this refactor.
- **FR-006**: Preserve content projection, the supported identification and
  accessibility attributes (`id`, `role`, `title`, `aria-hidden`,
  `aria-label`, `aria-labelledby` and `aria-describedby`), and custom
  classes. Honour all existing alignment choices, including explicit left
  alignment in a right- or centre-aligned parent. Omitted alignment MUST
  NOT impose left alignment. For supported conflicting utilities at the
  same breakpoint and state, caller classes win; nonconflicting size,
  colour and other styling remain. Responsive and state-specific utilities
  retain their normal scope.
- **FR-007**: Update existing Typography callers to use the standard variant
  and tone options wherever they express the same intended presentation.
  Remove redundant `as` choices when they match the default; retain
  meaningful semantic overrides. Preserve deliberate responsive sizing,
  nested text treatments and one-off presentation where no equivalent
  standard option exists; do not convert every native text element.
  Inventory every use, including effective foreground colour and surrounding
  semantics. Preserve intentional contextual colours with an explicit
  appropriate tone or justified custom class, including muted media captions
  and soft project bullets whose parent colour would otherwise be masked.
  Separately record intentional colour changes for owner review, including
  replacement of legacy palette overrides with the proposed theme roles.
- **FR-008**: Verify the affected rendered pages retain their wording,
  reading order, meaningful heading hierarchy, links, actions, media and
  usable reflow. Check actual text contrast for changed foreground/background
  combinations against WCAG 2.2 AA, including normal-size muted text.
- **FR-009**: Keep this a bounded Typography contract and caller refactor.
  No new fonts, dependencies, palette redesign, routes, public copy changes or
  rendering architecture changes are included.

## Success Criteria

### Measurable Outcomes

- **SC-001**: All 11 supported variants produce the documented default element
  and theme size; omitted choices produce the documented body/default
  behaviour. `header-text` is absent from the supported contract and callers.
- **SC-002**: All nine supported override elements can be chosen without
  changing the selected presentation, content or supported attributes.
- **SC-003**: All nine semantic tones follow their documented theme roles,
  including after a theme token changes; no legacy tone names remain in
  repository callers.
- **SC-004**: For affected rendered pages, checks at 320, 768 and 1280 CSS
  pixels show no new text clipping, overlap or horizontal overflow. Changed
  text/surface combinations meet applicable WCAG 2.2 AA contrast thresholds.
- **SC-005**: All existing Typography uses are accounted for: standard
  styling is expressed by the component where equivalent, and retained
  custom styling or semantic overrides have an identifiable contextual need.
  No public wording, destination or interaction changes result.
- **SC-006**: Focused evidence covers default mappings, override independence,
  tone and size coexistence (including custom theme sizes), base and responsive
  custom-class precedence, explicit left versus omitted alignment and every
  supported attribute. Use independently established expectations and inspect
  rendered styles where class names alone cannot prove the outcome. Required
  repository checks and a separate review are reported before implementation
  acceptance.

## Assumptions

- The intended consumers are authors maintaining this website, not external
  library consumers. Coordinated removal of legacy tones is preferable to a
  new deprecated compatibility layer.
- Existing theme size and colour roles are authoritative. The component
  consumes those roles; it does not duplicate their numeric values.
- Existing variants already provide the requested standard sizing control.
  Independent selection of every theme size through a new option is not
  assumed; custom classes remain the exceptional escape hatch.
- The default mapping is a useful convention, not automatic inference of
  document structure. The tone replacement mappings and removal of legacy
  tones and `header-text` are covered by the owner approval above.
- The approved theme feature remains subject to its recorded outstanding
  verification; this specification does not declare it complete. Owner
  approval of the typography work permits a bounded exception to the theme
  feature's typography-preservation boundary for the semantic and colour
  changes specified here, while retaining existing type styling and theme
  values, once implementation is separately authorised. It does not
  retroactively change the theme feature's scope, approval or checks. Before
  implementation, confirm the applicable theme candidate and coordinate
  overlapping work. The theme feature's scoped testing waivers do not
  automatically apply here.
- Confirm the recorded specification/task approval and referenced delivery
  design, and obtain explicit implementation authority before code changes.
