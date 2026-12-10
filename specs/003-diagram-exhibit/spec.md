# Feature Specification: Reusable diagram exhibit

**Feature Branch**: `feat/diagram-component` (existing branch)

**Created**: 2026-12-10

**Status**: Implementation complete; owner accepted with limitations on
2026-12-10; 003-R4 mobile legibility and durable tests signed off the same
day (see [acceptance record](../../.project/work-records/003-acceptance-sign-off.md)).
Owner-approved on 2026-12-10, together with the plan, tasks and associated
design. Acceptance does not authorise commits, integration, publication or
release.

**Input**: The owner requested collaborative planning of a reusable diagram
component, supplying a diagram exhibit brief and the refined Cobalt Slate
Gold HTML reference. The brief proposes an interactive homepage exhibit; its
proposed copy and claims are not independently approved for publication.

## Approval

On 2026-12-10 the owner directed: “please approve the plans and approve all
for implementation. Then i want you to stop”. This approves this specification,
the [plan](plan.md), [tasks](tasks.md) and their linked design and verification
artifacts, and authorises their local implementation when work resumes.
No task is completed by this approval. Existing verification gates, the mobile
decision boundary and separate editorial/disclosure approval before
publication remain in force.

## Clarifications

### Session 2026-12-10

- Q: What should visitors see without JavaScript? → A: All diagrams as
  sequential content.
- Q: How should diagrams remain legible on narrow screens? → A: Explore
  preserving reference proportions and providing an accessible way to inspect
  the artwork first; consider specific mobile views if that is too complicated.
- Q: What constitutes success and the right testing approach? → A: A completed
  reusable diagram exhibit that meets this specification, supported by solid,
  durable tests chosen for quality rather than quantity.

## User Scenarios & Testing

### User Story 1 - Understand the work visually (Priority: P1)

A prospective client explores concise diagrams of engineering work and can
read the explanation and follow a relevant case-study link when available.

**Why this priority**: The exhibit should help visitors understand real
engineering decisions, not merely decorate the homepage.

**Independent Test**: Open the exhibit, select each available example and
compare its diagram, note and destination with the approved content and
reference.

**Acceptance Scenarios**:

1. **Given** three examples, **When** the exhibit first appears, **Then** the
   first example and its explanation are visible.
2. **Given** an example is selected, **When** the visitor selects another,
   **Then** the diagram, accessible description, note and optional link all
   correspond to the newly selected example.
3. **Given** a case-study link is shown, **When** it is followed, **Then** it
   reaches its verified intended destination rather than a prototype hash or
   unrelated page.

### User Story 2 - Explore with different devices and input methods (Priority: P1)

A visitor can understand and navigate the exhibit on small and large screens,
using a keyboard or assistive technology as well as a pointer.

**Why this priority**: The engineering evidence must not be restricted to
one viewport or input method.

**Independent Test**: Exercise the exhibit with a keyboard and an assistive
technology, with and without browser scripting, at representative widths.

**Acceptance Scenarios**:

1. **Given** multiple examples, **When** a keyboard user moves through and
   selects tabs, **Then** focus and selection are apparent, the active tab
   is associated with its panel, and the panel contains the selected example.
2. **Given** a diagram, **When** an assistive-technology user encounters it,
   **Then** a useful accessible title and description convey its essential
   relationships without repeating decorative labels.
3. **Given** a 320 CSS pixel viewport, **When** the visitor reads and operates
   the exhibit, **Then** its controls and explanation remain usable without
   unintended page-level horizontal overflow. The diagram scales to the
   exhibit's width (developer decision 2026-12-10: no native-size inspection
   region); narrow regions show the diagram's compact layout with every
   label at 10 CSS px or larger (FR-009).
4. **Given** scripting is unavailable, **When** the visitor opens the page,
   **Then** every diagram, description, note and available link is accessible
   in the supplied order without relying on interactive tabs.

### User Story 3 - Author another exhibit without custom artwork (Priority: P1)

A site author defines another set of diagrams and their appearance using
structured data rather than creating a bespoke component for every example.

**Why this priority**: Reuse and independent visual control are the purpose
of the component.

**Independent Test**: Supply a separately authored set with different shapes,
colours, transparencies, connections and notes, and verify both its appearance
and behaviour without changing the renderer.

**Acceptance Scenarios**:

1. **Given** a valid set with one or more diagrams, **When** an author supplies
   it to the exhibit, **Then** each diagram and its associated content appear
   in the supplied order.
2. **Given** a shape with transparent fill and visible text, **When** the
   diagram is rendered, **Then** its fill transparency does not fade the text.
3. **Given** two exhibits on the same page, **When** either is operated,
   **Then** their selection, labels and graphical references do not interfere.

### Edge Cases

- An empty set renders no exhibit and no empty tab controls.
- One diagram is immediately available without an unnecessary tab control.
- Many or long tab labels remain reachable and identifiable without hiding
  their text or causing unintended page-level overflow.
- A diagram without a link displays its note and footer label without an
  empty or misleading link. Omit a link whose intended destination is
  unavailable or not approved; do not substitute a different destination.
- Duplicate diagram or element identifiers, invalid styles or opacity, and
  missing connection references are authoring errors. Report the affected
  diagram and error explicitly and do not render that invalid diagram. The
  plan must define the reporting boundary.
- A supplied opacity of zero is meaningful and must not be replaced by a
  default. Omitted values use documented defaults.
- On a narrow screen, proportional scaling alone may make the reference's
  smallest labels difficult to read. The artwork scales to fit (developer
  decision 2026-12-10), and a compact layout of the same words keeps labels
  legible in narrow regions (FR-009).

## Requirements

### Functional Requirements

- **FR-001**: Provide a reusable, data-driven exhibit for an ordered set of
  diagrams, with configurable exhibit heading and supporting count or label.
  The first placement is the homepage header.
- **FR-002**: Each diagram definition supplies a stable identifier, tab label,
  accessible title and description, canvas, ordered visual elements,
  connections, supporting note and footer label, and an optional link.
- **FR-003**: Render diagrams from structured definitions, not pre-rendered
  images or one-off hard-coded diagram components. Support explicitly
  positioned rectangles, rounded corners, circles, text, boundaries and
  annotations, with a controllable paint order. Support the source's dashed
  strokes and positioned text properties, including family, size, weight,
  letter spacing and alignment.
- **FR-004**: Support connections with explicit endpoints, gaps and bends,
  independently styled lines and optional arrowheads and labels. Relationships
  must not be limited to automatic centre-to-centre connections.
- **FR-005**: Support independent colour and opacity for fills, strokes, text, connections, arrowheads, annotations and boundaries. Document
  accepted colour formats, defaults, inheritance and how embedded colour alpha
  combines with explicit opacity. Named theme colours and direct colour
  overrides may coexist. Explicit zero opacity must be preserved. The canvas
  backdrop (colour, dots and glow) is a fixed site style shared by every
  diagram, not diagram data (developer decision 2026-12-10).
- **FR-006**: Make the three supplied Architecture, Migration and Security
  diagrams reproducible from data. Match their reference geometry, element
  ordering, text, fonts, colours, line and arrow placement, canvas and
  surrounding exhibit styling; retain the reference's deliberately different
  diagram colours rather than substituting approximate theme values. Note any
  approved deviations explicitly. The surrounding exhibit styling and canvas
  backdrop use existing theme tokens (developer decision 2026-12-10; see
  "Superseded for the chrome" in [research.md](research.md)).
- **FR-007**: Provide a first-selected example and, for multiple examples,
  labelled keyboard-operable tabs with associated panels, visible focus,
  understandable selected state and predictable navigation. In the
  tab interface, arrow keys move between tabs with wraparound and Home and
  End reach the first and last tab; moving focus to a tab selects it and
  updates the associated panel. Ensure each instance has independent state
  and identifiers.
- **FR-008**: Provide an accessible title and description for each diagram,
  keep decorative drawing details from creating redundant announcements, and
  make essential meaning available without relying on colour, hover or motion.
- **FR-009**: Render the exhibit's content in the initial server response.
  Without scripting, present all diagrams and their descriptions, notes and
  available links sequentially in the supplied order; do not present inactive
  tabs that cannot work. Support representative mobile, tablet and desktop
  layouts and reduced motion. The exhibit fills the width available where it
  is placed and the artwork scales proportionally to fit, centred, without a
  local scroll or native-size inspection region (developer decision
  2026-12-10). Diagram text renders at 10 CSS px or larger wherever the
  canvas region is at least 256px wide: a diagram may supply a compact layout
  of the same words that a CSS container query shows below a 400px (25rem)
  region, without scripting, and validation rejects text that would render
  smaller (developer decision 2026-12-10, 003-R4).
- **FR-010**: Preserve existing homepage content, ordering, navigation and
  site behaviour apart from the proposed addition. Resolve case-study
  destinations against actual routes; do not treat prototype hash links as
  verified routes. Content, claims and disclosure remain subject to owner
  editorial approval.
- **FR-011**: Use structured, constrained input; do not insert arbitrary
  untrusted HTML or SVG. Define and verify behaviour for empty input, omitted
  styles, invalid values, duplicate identifiers and missing references.
  Identify authoring errors explicitly and do not render invalid diagrams.
- **FR-012**: Keep scope to the reusable exhibit, its three initial examples,
  homepage placement and their verification. An editor, automatic layout,
  new case-study routes, a backend, a new font dependency, broader homepage
  rewrite, deployment and release are excluded.

### Proposed initial content

The brief proposes the following notes and destinations. They are draft copy,
not evidence of owner approval or permission to disclose. The listed paths
correspond to current project slugs; verify the rendered destination and
publication status before showing each link. The reference footer labels are
“Simplified architecture” for Architecture and “Simplified workflow” for
Migration and Security.

| Tab          | Proposed note                                                                                                                              | Intended destination               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| Architecture | **Customer portal modernisation.** A new public interface connects to existing lease data while the legacy system remains in internal use. | `/projects/autodash`               |
| Migration    | **5,000+ accounts.** Credentials were upgraded on successful sign-in instead of forcing a mass password reset.                             | `/projects/autodash-migration`     |
| Security     | **Server-enforced approval.** Sensitive actions require fresh verification without interrupting routine portal use.                        | `/projects/step-up-authentication` |

The proposed link text is “Explore the case study ↗”; the reference heading is
“Inside the work” with “Engineering evidence / 01–03”. The heading and count
must remain suitable for other diagram sets. Before publication, review the
exact wording, quantitative and technical claims, and disclosure permission
with the owner; do not assume the reference approves them.

### Key Entities

- **Exhibit**: A configurable heading and ordered collection of diagrams.
- **Diagram**: An identifiable canvas, accessible explanation, ordered visual
  elements and connections, note, footer label and optional destination.
- **Visual element**: A positioned shape, boundary, text or annotation with
  independent appearance and drawing order.
- **Connection**: An explicitly routed relationship with its own line,
  optional arrowhead and optional label.

## Success Criteria

### Measurable Outcomes

- **SC-000**: Deliver the reusable exhibit and its initial examples meeting
  the requirements below, supported by focused, durable tests of meaningful
  behaviour and risks. Test count is not an acceptance target.
- **SC-001**: All three reference diagrams can be authored through the shared
  data contract and visually compared against the supplied reference,
  including their canvas, geometry, paint order, typography, colours and
  connecting paths; any deviations require owner agreement.
- **SC-002**: A separately authored set of at least two diagrams renders
  without renderer changes, including independently styled canvas, fill,
  stroke, text, connection, arrowhead, boundary and annotation; transparent
  fills with visible text; an elbow connection; and both named and direct
  colours. Check explicit zero, omitted opacity and embedded colour alpha
  against the documented compositing behaviour.
- **SC-003**: At 320, 375 or 390, 768 and 1280 CSS pixels, every example,
  note and applicable link is accessible; tabs remain operable and the page
  has no unintended horizontal overflow. At 320 and 375 or 390 CSS pixels,
  the artwork scales to fit and the compact layouts (FR-009) render every
  diagram label at 10 CSS px or larger. With scripting disabled, verify all
  examples and their accompanying content in order.
- **SC-004**: Keyboard checks cover initial focus, tab navigation, selection,
  arrow-key wraparound and automatic activation, Home and End, panel
  association and visible focus; a named assistive-technology check confirms
  descriptions and selection. Essential meaning is available without colour
  or animation.
- **SC-005**: Focused checks cover empty and single-item sets, long labels,
  multiple instances, zero opacity, omitted styles, duplicate identifiers,
  invalid opacity and missing connection references. Every displayed case
  study link reaches its verified intended route.
- **SC-006**: Public claims and disclosures are reviewed against evidence and
  owner-approved before publication; any required verification not run is
  reported and prevents unqualified acceptance.

## Assumptions

- Site maintainers, not external library consumers, are the initial authors.
  The existing Qwik City rendering and loading model and project stack remain
  in place; a new dependency is not implied.
- The reference's Arial/sans-serif diagram labels and monospace annotations
  apply to diagram artwork only, not a site-wide font change.
- Supplied source brief:
  `/Users/radaskey/Downloads/diagram-exhibit-architect-brief.md`, SHA-256
  `7f1f7230e59c06a76d48098e86e11930643cd94ec979db5573d8465e45375778`.
  Visual reference:
  `/Users/radaskey/Downloads/contracting-theme-cobalt-slate-gold-refined.html`,
  SHA-256
  `708d069185c01c477da41f78e4618d7f16179ec9fcdbb071b8f7179b1aff2f2d`.
  These local paths are not distributed with a checkout. Before implementation
  and visual review, obtain accessible copies and verify their hashes.
- The existing theme feature explicitly excluded the exhibit and preserved
  existing copy and fonts. This approved feature is a separate, bounded
  departure; it does not rewrite the theme feature's historical scope or
  approvals.
- At 320 CSS pixels, a proportionally scaled reference canvas may make its
  smallest labels difficult to read. The proportional approach is the first
  exploration, not a waiver of browser verification or a prior approval of
  alternate mobile artwork.
