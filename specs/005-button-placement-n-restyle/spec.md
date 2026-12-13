# Feature Specification: Button placement and restyle

**Feature Branch**: `feat/004-button-centralization-and-restyle`

**Created**: 2026-12-13

**Status**: Owner-approved specification; complete implementation authorized.
The current assistant is not the implementer.

**Input**: User-requested specification based on
`/Users/radaskey/Downloads/button-centralisation-spec.md`, a rough proposal
that is input for review, not an independent approval record.

## Clarifications

### Subsequent owner requests

- The two hero actions should have equal dimensions and use the label
  “View my work” for the selected-work action.
- Hide the floating view-projects action on desktop while retaining it on
  mobile. The current implementation uses the existing `lg` boundary:
  visible below 1024 CSS pixels and hidden at 1024 pixels and above.
- Provide a dedicated borderless text button for “Selected work”, and allow
  the existing button components to accept optional leading and trailing icons,
  text alone or a named icon alone, but not empty content.

### Session 2026-12-13

- Q: Which gold should the buttons use? → A: Keep and preserve the current
  theme palette.
- Q: Should the header home-mark change be included? → A: Use the bordered
  B/L mark.
- Q: Which existing actions should get the strongest visual emphasis? → A:
  Consultation and phone actions are primary; process, demo-evidence,
  repository, email, demo-submit and not-found actions are supporting or
  utility.
- Q: How should reused buttons be organised, and which specialised controls
  are excluded? → A: Give each button type reused across the site its own
  component file; do not make a generic button component. Exclude modal
  buttons and the diagram component's tabs.

## Owner approval and implementation authority

- **Approved**: On 2026-12-13, the owner approved the entire specification,
  including its scope, requirements, acceptance criteria and exclusions.
- **Implementation**: The owner explicitly approved complete implementation
  of the in-scope feature defined here, not just a subset.
- **Execution responsibility**: This authorization is active, not deferred.
  The current assistant will not implement the feature; implementation is for
  another authorized implementer.
- **Prerequisites and limits**: Before implementation starts, complete the
  approved-plan and actionable-task prerequisites in Constitution III. This
  approval does not authorize merge, publication, release, deployment or
  changes to infrastructure or permissions.

## User Scenarios & Testing

### User Story 1 - Maintain a consistent button system (Priority: P1)

A site maintainer can find a dedicated component file for each in-scope button
type reused across the site and update that shared button without recreating
it at each use.

**Why this priority**: Scattered and inconsistent controls make the site
harder to maintain and undermine the approved visual theme.

**Independent Test**: Review the live inventory, locate the dedicated file
for every reused in-scope button type, and confirm each repeated use comes
from that file.

**Acceptance Scenarios**:

1. **Given** the existing site, **When** its controls are inventoried,
   **Then** every in-scope button type reused across the site has its own
   dedicated component file and out-of-scope controls are recorded.
2. **Given** a button type used in multiple places, **When** its component is
   updated, **Then** all of its uses receive the same presentation.
3. **Given** a new button type intended for repeated use, **When** it is
   added, **Then** it has a dedicated component file rather than being added
   as another variant of a generic button.

### User Story 2 - Recognise action importance (Priority: P1)

A visitor can distinguish prominent actions from supporting actions and
utility controls while moving between the homepage, project pages and
interactive content.

**Why this priority**: Clear emphasis helps prospective clients find the
site's existing enquiry and work-exploration actions without changing the
site's content or journey.

**Independent Test**: Review the existing actions on representative pages at
mobile and desktop widths and verify that their visual emphasis communicates
their established role.

**Acceptance Scenarios**:

1. **Given** a page with a primary and supporting action, **When** a visitor
   views them, **Then** the primary action is visually more prominent while
   both remain legible and usable.
2. **Given** an in-scope utility control such as a gallery selector, **When**
   it is used, **Then** its presentation fits the theme without making it
   appear to be a primary enquiry action.
3. **Given** the same control type on different pages, **When** a visitor
   encounters it, **Then** it has a recognisable and consistent visual
   treatment appropriate to its role.

### User Story 3 - Continue using existing site controls (Priority: P1)

A visitor can continue navigating, submitting forms and operating the site's
interactive controls with the same destinations, meanings and feedback as
before the visual change.

**Why this priority**: A visual improvement must not disrupt existing
enquiry, navigation, media or accessibility journeys.

**Independent Test**: Exercise representative link, form, menu, toggle,
gallery and floating-control journeys with pointer and keyboard input;
compare their destinations, state changes and feedback with the established
behaviour. Confirm excluded modal buttons and diagram tabs remain untouched.

**Acceptance Scenarios**:

1. **Given** a control that navigates, **When** it is activated, **Then** its
   existing destination and link behaviour are preserved.
2. **Given** a control that performs an action, **When** it is activated,
   **Then** its existing action, keyboard behaviour and applicable pending,
   disabled, selected or error state are preserved.
3. **Given** a keyboard user, **When** they move focus among controls and
   activate them, **Then** focus remains visible and the established
   interaction is operable.
4. **Given** a narrow viewport or reduced-motion preference, **When** a
   visitor uses a control, **Then** the control remains visible and usable
   without introducing clipping or unnecessary motion.
5. **Given** the shared header, **When** it is displayed, **Then** it shows
   the bordered B/L mark and retains the existing home destination and
   accessible operation.
6. **Given** browser scripting is unavailable, **When** a visitor opens a
   page with interactive content, **Then** its existing no-script content
   and fallback links remain available.

### Scope and exclusions

The feature covers existing application-authored buttons and action links.
Each button type reused across the site has its own component file; one-off
controls are not extracted solely to create a file per occurrence. The
diagram shows the restyle boundary:

```mermaid
flowchart TD
  controls["Existing app-authored controls"]
  controls --> reused["Button types reused across the site"]
  reused --> files["One dedicated component file per reusable type"]
  files --> actions["Primary/supporting actions<br/>Compact text and icon actions"]
  files --> links["Navigation links styled as actions"]
  files --> stateful["In-scope toggles, gallery controls and floating utilities"]
  files --> surfaces["Header/navigation · homepage · project/About/not-found<br/>Media, galleries and related actions"]
  controls --> excluded["Explicit exclusions; leave unchanged"]
  excluded --> modal["Buttons in modals"]
  excluded --> tabs["Tabs in the diagram component"]
  controls --> native["Other non-button links and native controls"]
```

The inventory must distinguish reusable button types, one-off controls and
deliberate exclusions. Modal buttons and diagram tabs are not restyled or
refactored by this feature.

The feature restyles and centralises the existing controls; it does not add
actions or change their current placement, copy, destinations, routes,
navigation structure, page content, media, access controls or interaction
model. The header home link uses the bordered B/L mark, without adding a full
name, subtitle or header call to action. No global palette, font or typography
redesign is included. New components, dependencies, broad application redesign,
publication and release are outside this specification.

### Proposed visual direction

Primary actions use the approved gold-and-dark-foreground treatment; secondary
actions use a restrained outline or slate surface with icy-blue emphasis.
Utility controls use role-appropriate treatments rather than inheriting the
primary call-to-action appearance. Hover, focus, selected, pressed, disabled
and pending states remain distinguishable without changing what a control
does. Retain the approved fonts and current palette. No global theme token or
diagram colour change is included.

### Edge Cases

- Several controls of one type appear together or on separate routes; their
  shared appearance remains consistent without conflating their state.
- An in-scope button type is reused at multiple callers; every use comes from
  its dedicated component file, while one-off controls remain with their
  current owner.
- Navigation links and action buttons coexist; styling does not change their
  native meaning, destination handling or keyboard activation.
- A control is selected, expanded, pressed, disabled, pending or reporting an
  error; users can still distinguish its state and do not receive misleading
  enabled-state feedback.
- An icon-only control has no visible text; it retains an accessible name.
- A control label is long, a label wraps, or controls appear at a 320 CSS
  pixel viewport; text and focus remain visible and controls do not cause
  unintended page-level horizontal overflow.
- Gallery controls have boundary states; their established keyboard,
  selection and focus behaviour remains intact.
- Modal buttons and diagram tabs are explicitly out of scope and stay
  unchanged.
- A media or project link is the fallback when scripting is unavailable; its
  actual link destination remains usable.
- The protected demo action is unavailable or pending; its existing
  server-side access boundary and user feedback are unchanged.
- Reduced-motion preferences are active; non-essential transitions do not
  interfere with using the controls.

## Requirements

### Functional Requirements

- **FR-001**: Each in-scope button type reused across the site MUST have its
  own dedicated component file, and every intended use MUST use that
  component. The feature MUST NOT introduce a generic button component that
  combines unrelated button types as variants.
- **FR-002**: The visual hierarchy MUST distinguish prominent actions,
  supporting actions and utility controls while preserving the current
  owner-approved Cobalt Slate Gold palette. Primary actions MUST use the
  existing brand gold; no button-specific replacement gold or global palette
  change is included.
- **FR-003**: All existing in-scope controls MUST be inventoried and either
  use the dedicated component for their reused type or be identified as a
  one-off that remains with its current owner. The inventory MUST distinguish
  native actions from navigation links and document deliberate exclusions.
- **FR-004**: The feature MUST preserve each control's existing purpose,
  visible label, destination, route, placement and content. It MUST NOT add
  new actions or alter public copy.
- **FR-005**: Navigation MUST retain link semantics and existing destinations;
  commands MUST retain button semantics; form actions MUST retain their
  existing submission behaviour. Controls MUST NOT gain nested interactive
  elements or substitute script-driven navigation for an existing link.
- **FR-006**: Existing keyboard operation, focus behaviour, accessible names,
  programmatic state, handler behaviour, selection behaviour and applicable
  pending, disabled and error feedback for in-scope controls MUST be
  preserved.
- **FR-007**: Controls MUST remain distinguishable and usable across
  representative mobile, tablet and desktop layouts. Restyling MUST preserve
  existing usable target sizes, visible focus, applicable contrast and
  reduced-motion behaviour, and MUST NOT introduce unintended overflow or
  clipping.
- **FR-008**: Styling MUST reflect a control's role. Consultation and phone
  actions MUST receive primary emphasis. Process, demo-evidence, repository,
  email, demo-submit and not-found actions MUST receive supporting or utility
  treatment. An in-scope toggle, gallery selector, icon-only control or
  floating utility MUST NOT be made visually or semantically equivalent to
  a primary call to action solely to simplify reuse.
- **FR-009**: Existing server-rendered, no-script fallbacks and protected demo
  access behaviour MUST remain intact. Gallery controls MUST retain their
  geometry, 44-by-44 hit areas, media-selection, active-player lifecycle and
  playback behaviour.
- **FR-010**: The header home link MUST display `B/L` within a softly
  rounded bordered square, retain the existing home destination and
  accessible name, and preserve keyboard and pointer operation. Do not add a
  full name, subtitle or header call to action.
- **FR-011**: Modal buttons and tabs in the diagram component MUST remain
  untouched by this feature. Their visual treatment, markup, handlers, state
  and existing interaction contracts are excluded from migration.

### Assumptions

- The feature is about consistent ownership and restyling of existing
  controls, not changing where they appear. The supplied outline excludes
  layout changes; all current control locations remain unchanged.
- The current approved Cobalt Slate Gold theme, its fonts, content and
  interaction contracts remain the baseline. The existing theme palette is
  retained.
- Existing controls on the live branch, rather than the occurrence counts or
  source inventory in the rough outline, determine the final implementation
  inventory.
- Ordinary links remain links unless their existing role is explicitly that
  of an action control.
- The project remains `business-website`; this feature does not alter the
  current business identity, offering or future project direction.
- The owner has approved complete implementation of this specification. The
  current assistant is not the implementer. The approval does not authorize
  merge, publication, release or deployment.

## Success Criteria

### Measurable Outcomes

- **SC-001**: 100% of live in-scope controls are accounted for in an inventory,
  mapped to one shared treatment, or recorded as an approved exception.
- **SC-002**: Every in-scope control on the agreed route and component
  inventory has a consistent role-appropriate appearance; no independently
  maintained duplicate treatment remains without an approved exception.
- **SC-003**: Every control type in the approved live inventory is checked
  against its baseline destination or action and applicable keyboard and
  state behaviour. Checks include gallery boundaries and media lifecycle,
  and protected demo submission. Modal buttons and diagram tabs are verified
  as unchanged exclusions.
- **SC-004**: At 320, 375 or 390, 768, 1024 and 1440 CSS pixels, no in-scope
  control has new clipping, obscured focus or unintended page-level
  horizontal overflow.
- **SC-005**: Every in-scope control has a visible keyboard focus indication
  and appropriate accessible name/state; applicable contrast and target-size
  requirements pass review against WCAG 2.2 AA.
- **SC-006**: A visual comparison confirms the shared control system follows
  the owner-approved palette and hierarchy; any deviations and unresolved
  verification are explicitly reported.
- **SC-007**: Every in-scope button type reused across the site has one
  dedicated component file used by all intended callers; no generic button
  component is introduced. Modal buttons and diagram tabs have no
  feature-caused changes.
