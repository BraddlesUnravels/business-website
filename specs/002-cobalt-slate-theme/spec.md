# Feature Specification: Cobalt Slate Gold visual theme

**Feature Branch**: `feat/style-tweak-test` (current branch; no new branch)

**Created**: 2026-12-07

**Status**: Owner-approved 7 December 2026. The owner separately authorised
local implementation on 7 December 2026, beginning with Phase 1. This does
not authorise push, merge, publication or release.

**Input**: The owner approved the refined Cobalt Slate Gold mockup as the
visual-only reference, excluding its interactive exhibit, and approved its
radial background in place of the current directional-blue background. The
owner directed that current fonts remain unchanged and retired feature 001.
On 8 December 2026, the owner removed the 200% zoom requirement; other
accessibility requirements remain. On 9 December 2026, the owner waived
further isolation-specific testing for this feature and accepted the
unverified named assistive-technology check and the absence of an additional
independent review of the final header target-size fix. A full WCAG audit is
deferred until after future content changes; those stages are not yet scoped.

## User Scenarios & Testing

### User Story 1 - Recognise a cohesive website (Priority: P1)

A visitor sees a consistent, restrained visual theme across the homepage,
shared navigation and footer, while the existing content and actions remain
familiar and usable.

**Why this priority**: The shared shell and homepage establish the visual
identity and carry the main navigation.

**Independent Test**: Visit the homepage at desktop and mobile widths, compare
the applicable visual regions with the reference, and exercise the existing
navigation, project and scrolling actions.

**Acceptance Scenarios**:

1. **Given** the homepage, **When** a visitor views it, **Then** the shell,
   background, colours, surfaces and interaction states follow the reference
   within the exclusions below, and current homepage wording and order remain.
2. **Given** a narrow viewport, **When** a visitor opens the navigation,
   follows a link or dismisses the menu, **Then** existing destinations and
   keyboard behaviour work without clipping or horizontal overflow.

### User Story 2 - Explore existing work (Priority: P1)

A visitor can move from selected work to the existing project and About
pages, view their media and return through existing links with a consistent
visual treatment.

**Why this priority**: Project evidence and navigation must remain available
throughout a shared-theme change.

**Independent Test**: Open each existing project and About route, including the
unknown-project page, and exercise representative related links, media and
the demo action using test-only configuration.

**Acceptance Scenarios**:

1. **Given** a project or About page, **When** it is opened or refreshed,
   **Then** its existing content, media, links and metadata are retained and
   its presentation is consistent with the homepage.
2. **Given** the protected demo action, **When** it is exercised with a
   configured test-only link and separately with demo settings absent,
   **Then** the existing redirect and unavailable-error behaviour are
   retained without contacting the real demo.

### User Story 3 - Navigate accessibly (Priority: P1)

A visitor using a keyboard, reduced motion or a small screen can read
and operate the site's existing content and controls.

**Why this priority**: A visual change must not make existing journeys less
usable or hide essential information.

**Independent Test**: Traverse representative pages with keyboard and reduced
motion, and inspect focus, contrast and reflow.

**Acceptance Scenarios**:

1. **Given** keyboard navigation, **When** controls receive focus, **Then**
   focus is visible and existing menu, dialog and link behaviour is preserved.
2. **Given** reduced motion or a small screen, **When** a visitor reads the page,
   **Then** relevant information and controls remain available without
   unintended horizontal scrolling or obscured content.

### Edge Cases

- Long content, empty optional metrics or media, unknown project routes and
  disabled, pending or error controls retain their existing meaning.
- Preserve demo submission states observed in the baseline; do not add a
  pending or disabled state or change native submission to create one.
- Existing project metrics are hidden below the current desktop breakpoint;
  changing that visibility requires separate approval rather than being
  silently classified as a colour change.
- A reference detail that depends on the omitted exhibit, different content
  or different fonts is not recreated with fabricated content or placeholders.
- At 320 CSS pixels with reduced motion, carousel labels may be clipped:
  this is a source-inspection concern, not a confirmed browser failure. Compare
  their visual reachability and assistive-technology availability with the
  baseline. If inaccessibility is confirmed, an in-scope CSS-only reflow may
  expose existing items in order without new content, controls or interactions.
  If a remedy requires a material behaviour change or new functionality,
  acceptance is blocked pending an owner decision.

## Requirements

### Functional Requirements

- **FR-001**: Apply the approved refined Cobalt Slate Gold visual direction to
  the shared shell, current homepage, existing project detail and About pages,
  and project-not-found presentation. The approved visual reference is
  identified in [plan.md](plan.md).
- **FR-002**: Replace the committed directional-blue background with the
  reference radial background. It must move with the document as in the
  reference, not remain fixed to the viewport; keep a single background
  treatment and avoid a competing page-wide glow.
- **FR-003**: Preserve current fonts, font families, weights and text styling,
  including size, line-height, tracking and casing. Matching the mockup's
  typography is not a requirement.
- **FR-004**: Preserve current public copy, content, ordering, project
  selection, evidence, routes, metadata, contact and navigation destinations,
  media and their alternatives. No prototype content or claims are imported.
  The owner subsequently directed correction of four broken related links:
  the About-to-CRM, CRM-to-About, CRM-to-site-rebuild and
  ransomware-recovery-to-AutoDash links. These corrections are exceptions to
  destination preservation, not new routes or content.
- **FR-005**: Preserve existing menu, carousel, scrolling actions, media
  viewer and playback, related links and protected demo behaviour, including
  relevant observed loading, error and disabled states. The owner approved
  one exception: when the image-viewer caption overflows in constrained
  space, make it keyboard-scrollable while keeping the image usable.
- **FR-006**: Use consistent reference-derived colours, borders, surfaces and
  interaction states, including visible keyboard focus. Do not add a standard
  card hover lift or glow.
- **FR-007**: Support usable reflow from 320 CSS pixels, keyboard operation
  and reduced motion; do not hide additional essential content.
  Use a mobile-first approach to changed layouts, retaining meaningful
  reading and keyboard order. Check text and focus contrast and applicable
  pointer target size or spacing against WCAG 2.2 AA criteria; preserve
  existing usable target sizes and spacing.
- **FR-008**: Verify each existing project route, About route, unknown-project
  behaviour and representative media, navigation, focus and demo paths against
  the built application; use the existing test-only demo configuration.
- **FR-009**: Retain the current rendering architecture and dependencies. No
  new exhibit, static exhibit substitute, route, backend, data model, public
  claim, font dependency, content rewrite, analytics change or deployment is
  included.
- **FR-010**: Record baseline and final results, screenshots and known visual
  differences, and obtain a separate review before owner acceptance. Missing
  required verification prevents unconditional acceptance.

## Success Criteria

### Measurable Outcomes

- **SC-001**: All in-scope routes pass a smoke check, and representative
  project, About, unknown-project and demo paths retain their existing
  behaviour and content.
- **SC-002**: At 320, 375 or 390, 768, 850, 959, 960, 961, 1023, 1024,
  1100, 1280 and 1440 CSS pixel widths, representative pages show no
  unintended clipping, overlap or horizontal scrolling; reduced-motion
  checks also pass. Mobile navigation is usable below 961 CSS
  pixels, desktop navigation from 961 CSS pixels, and existing metric
  visibility is preserved around 1024px.
- **SC-003**: All tested navigation, menu, media and focus paths remain usable
  by keyboard; applicable text and focus contrast and pointer target size or
  spacing checks meet WCAG 2.2 AA.
- **SC-004**: Screenshots and computed colours demonstrate the reference
  direction and approved document-relative background at the top, middle and
  end of a long page, with content-, exhibit- and font-related differences
  documented rather than disguised.
- **SC-005**: Existing wording, project order and selection, routes, media and
  destinations match the independently captured baseline; all required checks
  and any failures or exclusions are reported.

## Assumptions

- The reference is a visual direction, not permission to migrate the
  prototype's content, interaction model or hash router.
- Existing content may remain employment-oriented in this visual-only feature;
  editorial conversion and release readiness are separate work.
- Local implementation is authorised as recorded above; publication, push,
  merge and deployment require separate owner authority. The old 001 artifacts
  are historical, not a prerequisite or source of new homepage implementation
  work.
