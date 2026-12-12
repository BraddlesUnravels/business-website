# Feature Specification: Stacked media gallery

**Feature Branch**: `feat/004-stacked-media-gallery` (local only)

**Created**: 2026-12-10

**Status**: Owner-approved on 2026-12-12. This specification authorises local
implementation of the approved scope. It does not authorise commits, merge,
publication or release.

All assumptions A-01–A-15 are ratified. A-08 uses option (a): accept the
existing mobile recording caption verbatim, with no copy change.

**Input**: The owner supplied _StackedMediaGallery — component specification_
v1.1 (preserved verbatim at
[references/stacked-media-gallery-outline-v1.1.md](references/stacked-media-gallery-outline-v1.1.md),
SHA-256 `94c03abde2f3c7a9702e5788a5a054068140c6e4cdda95a728f950a891e39530`)
and directed the coordinator to produce a complete specification set without
asking questions. The outline is the input; this document is the
requirements home. Outline section references appear as "outline §n".

## Owner direction and clarifications

### Session 2026-12-10 (owner unavailable; coordinator assumptions)

The owner directed: make reasonable, defensible assumptions on specialist
advice, keep notes on important decisions, and have each phase independently
reviewed. No questions were asked. The following would normally have been
clarification questions; each is answered by a recorded assumption (decision
IDs refer to the decision log):

- Q: Should the gallery show five items on wide layouts? → A: Not in this
  version. Project content columns rarely reach the outline's 900px tier
  (only at viewports of about 964–1023px), no content has five related
  assets, and each extra mode adds untested configuration; at most three
  items are visible (D06).
- Q: What stage height should the gallery use? → A: The site's existing
  media bases combined: the image basis (32rem) and the video basis (75% of
  viewport height), not the outline's 640px; the outline itself prefers the
  existing height when smaller (D04).
- Q: Which real page opts in first? → A: The lease-balance case study's
  "The result" section, combining its existing mobile screenshot with the
  existing, already-published mobile recording. Publication of that placement
  needs owner ratification, including a caption-qualification risk (D15,
  A-08).
- Q: Is swipe navigation required? → A: No; deferred (D07).
- Q: Must a new full-screen video viewer be built? → A: No; native video
  full-screen is sufficient (D10).

## Purpose and scope

Prospective clients reviewing case studies often need to compare several
related phone screenshots or recordings. Presented one under another, they
make the page long and separate related evidence. The gallery presents an
explicitly grouped, ordered set of images and recordings in one media block:
one item fully visible in the foreground and its immediate neighbours
partially visible behind it, so the group uses spare horizontal space
without growing taller as items are added (outline §1).

**In scope**: one reusable gallery presentation; an opt-in authoring
mechanism for grouping existing project media; one initial case-study
integration; verification at the levels defined in the plan.

**Out of scope (non-goals)**: replacing existing media presentations;
automatic slideshows or cycling; autoplay; playing more than one video;
editing or adding portfolio assets; new full-screen video viewer; swipe
gestures; five visible items; author-configurable layout settings; a
group-level caption (D25); any new npm dependency, runtime or development; new public routes; changes to approved copy, captions,
claims or theme; site-wide playback coordination.

## User Scenarios & Testing

### User Story 1 - Compare related screens in one place (Priority: P1)

A prospective client reading a case study sees related mobile screens grouped
together, can bring any of them to the front, and reads the caption for the
item in front, without the page growing taller.

**Why this priority**: This is the presentation's purpose: related evidence
stays together and readable.

**Independent Test**: Open a gallery of three portrait images; select each
neighbour and use previous/next; compare stage height, foreground visibility
and caption against a single image of the same aspect ratio.

**Acceptance Scenarios**:

1. **Given** a gallery of three portrait images, **When** it first appears,
   **Then** the first item is fully visible in front, the next item is
   partially visible behind it to the right, and the stage is no taller than
   one fitted image of the same aspect ratio.
2. **Given** a middle item is in front, **When** the visitor selects the left
   neighbour, **Then** it moves to the front, the gallery title stays the same,
   and the item name, caption and position count ("1 / 3") update.
3. **Given** the image in front, **When** the visitor activates it, **Then**
   the existing full-size image viewer opens with that image; closing it
   returns focus to the image and keeps the same item in front.
4. **Given** the first or last item is in front, **When** the visitor tries to
   go further, **Then** nothing changes; the gallery never wraps around or
   shows duplicate or empty cards.

---

### User Story 2 - Watch a recording without interference (Priority: P1)

A visitor can bring a recording to the front, play it with the normal player
controls, move to other items and come back to where they left off, without
ever hearing two recordings or having video load that they did not ask for.

**Why this priority**: Recordings are the most persuasive evidence and the
most likely to misbehave (overlapping audio, wasted data, lost position).

**Independent Test**: In a gallery with an image and two recordings, play
one, switch away mid-playback, return, switch rapidly between items, and
observe playback state, position and network activity.

**Acceptance Scenarios**:

1. **Given** a recording behind the foreground item, **When** the visitor
   selects it, **Then** its poster becomes a player with controls and it
   stays paused until the visitor presses play.
2. **Given** a recording is playing, **When** the visitor selects another
   item, **Then** that playback stops, its player is removed and its position
   is remembered for this visit.
3. **Given** a recording was left part-way, **When** the visitor returns to
   it, **Then** it resumes from that position (within about one second) and
   stays paused until play is pressed.
4. **Given** a recording has never been brought to the front, **When** the
   page loads and the visitor views other items, **Then** none of that
   recording's video data is downloaded (its poster image may be).
5. **Given** a recording fails to load or play, **When** it is in front,
   **Then** the layout does not shift, an accessible error with a retry and a
   direct link is shown, and the visitor can still move to other items.
6. **Given** a recording's poster fails to load, **When** it is shown,
   **Then** a neutral preview of the same proportions with its name and play
   indicator replaces the poster, no load error is shown, and the recording
   still plays when brought to the front.

---

### User Story 3 - Use the gallery with any device, input or setting (Priority: P1)

A visitor using a narrow phone, a keyboard, a screen reader, reduced motion
or no scripting can still reach, identify and view every item.

**Why this priority**: Constitution VI requires usable, accessible content
across representative devices and input methods.

**Independent Test**: Operate the gallery keyboard-only and with a screen
reader at 320–1200px viewport widths, with reduced motion, and with scripting
disabled.

**Acceptance Scenarios**:

1. **Given** a keyboard user, **When** they tab through the gallery, **Then**
   every visible control is reachable in original item order with visible
   focus, and hidden items are not focusable.
2. **Given** focus is on gallery navigation, **When** the visitor presses the
   left or right arrow keys, **Then** selection moves by one item without
   wrapping; **and when** focus is inside the video player, the arrow keys
   control the player only.
3. **Given** a screen-reader user changes selection, **When** the new item
   comes to the front, **Then** its position and name are announced once,
   politely; playback progress is never announced.
4. **Given** a narrow column where neighbours cannot show a usable target,
   **When** the gallery renders, **Then** only the item in front is shown,
   with navigation still present, and the page does not scroll sideways.
5. **Given** reduced motion is preferred, **When** selection changes, **Then**
   it changes immediately without animation.
6. **Given** scripting is unavailable, **When** the page is opened, **Then**
   every item, title and caption is shown in order, images link to their
   full-size version, and recordings link to their video file.

---

### User Story 4 - Opt a group of existing media into the gallery (Priority: P2)

The site author groups existing screenshots and recordings for one case-study
section, in a chosen order, without copying assets or changing how any other
media on the site appears.

**Why this priority**: Reuse and safe opt-in are what make the presentation
maintainable; the initial integration depends on it.

**Independent Test**: Add a group to one section and check that it renders
in the authored order while every other page's media is unchanged; supply
invalid group data and check it is reported.

**Acceptance Scenarios**:

1. **Given** a section with an authored group, **When** the page renders,
   **Then** the group appears as one gallery in the authored order and the
   grouped items no longer also appear separately in that section.
2. **Given** any section without a group, **When** the page renders, **Then**
   its images, recordings, captions and layout are unchanged.
3. **Given** a group with a duplicate item, missing dimensions, empty source
   or a recording without a poster, **When** content checks run, **Then** the
   problem is reported with the affected group and item, and the page does not
   fail to load.

### Edge Cases

- **Empty group**: nothing is rendered (no empty frame or controls).
- **One item**: the existing single-media presentation is used, with no stack
  or navigation; a single recording still never autoplays or loops (FR-038).
- **Two items**: a valid stack with one neighbour and no placeholder for the
  missing side; the item in front stays centred.
- **More items than can be shown**: at most three are visible; the rest are
  reachable in order through navigation.
- **Mixed portrait and landscape items**: no item is cropped or stretched; a
  wide item may be shown smaller and centred; stage height stays constant;
  fewer neighbours are shown if needed.
- **Declared dimensions differ slightly from the actual file**: the item is
  letterboxed within its declared space, never stretched (known case:
  observation O1 in the decision log).
- **Rapid repeated selection between recordings**: only the current item ever
  has a player; no stale position is applied and no error is raised.
- **Recording that cannot seek**: it restarts at the beginning, paused.
- **Completed recording**: returning shows its end state; pressing play
  restarts it.
- **Opening full-screen video then leaving**: no second player exists and
  playback never continues out of sight after the gallery is removed.
- **Navigating to another page while a recording plays**: playback stops.
- **Group data changes while displayed** (authoring or development reload):
  the same item stays in front if it still exists; otherwise the nearest valid
  position is used, and any removed recording stops and its remembered
  position is discarded.
- **Image-only, recording-only and mixed groups**: all behave the same way;
  a recording-only group has a player only for the item in front.
- **Two galleries on one page**: their selection, announcements and players
  are independent.

## Requirements

Requirements are grouped by concern; the [acceptance criteria](#acceptance-criteria)
state the observable pass conditions.

### Functional Requirements

**Composition and appearance**

- **FR-001**: The gallery MUST present one media block with a stable title,
  optional device label (e.g. "Mobile"), a fixed-height stage, navigation
  when there are two or more items, and the **item name** and caption of the
  item in front. The item name is the author-supplied display name, else the
  recording's title or the image's alternative text; it is distinct from the
  existing per-recording device label. There is no group-level caption (D25).
- **FR-002**: The item in front MUST be centred, upright, fully visible,
  uncropped, at its intrinsic aspect ratio and above all other items.
- **FR-003**: Immediate neighbours MUST appear behind the item in front,
  offset to their side in original order (earlier items left, later items
  right), at 90% of their fitted size, initially overlapping the item in
  front by about 35% of the narrower item's width, vertically centred, without rotation,
  perspective, blur or strong dimming.
- **FR-004**: At most three items MUST be visible (the item in front and at
  most one neighbour on each side). When scripting is available, items beyond
  these MUST NOT be visible, focusable or exposed to assistive technology;
  FR-030 governs presentation without scripting.
- **FR-005**: Inactive recordings MUST show their own poster with a small play
  indicator, where the visible preview leaves room for it, that does not
  cover the whole selectable area; the preview's accessible name always
  identifies it as a recording. A missing or broken
  poster MUST be replaced by a neutral, same-proportion preview showing the
  recording's title and play indicator.
- **FR-006**: The gallery MUST show the position count ("n / N"),
  previous/next controls and one direct-selection indicator per item. The
  previous/next controls and each indicator MUST offer a pointer target of at least 44×44 CSS px,
  even if its visible mark is smaller.
- **FR-007**: The gallery MUST NOT use empty device frames, duplicate cards,
  wrap-around neighbours or placeholders.
- **FR-008**: The gallery MUST use the site's existing borders, corner radius,
  shadows and focus treatment; selection changes MAY animate briefly
  (about 220ms) and MUST NOT animate when reduced motion is preferred.

**Layout and responsiveness**

- **FR-009**: Stage height MUST NOT exceed the site's existing image basis
  (32rem) or its video basis (75% of the viewport height), MUST be reserved before any media
  loads, and MUST NOT change when the selection changes or media finishes
  loading.
- **FR-010**: Layout MUST be determined by the gallery's own available width,
  not the viewport alone, so it works in narrow content columns.
- **FR-011**: As width decreases, neighbours MUST first overlap the item in
  front more, and only then MAY the fitted size reduce. Neighbours MUST be
  shown only while each exposes at least 44 CSS px and **every** item in the
  gallery, when in front, would keep at least 75% of the width it would have
  alone (the worst case, evaluated once per gallery and width); otherwise
  only the item in front is shown. This choice MUST NOT change as the
  selection changes.
- **FR-012**: No neighbour MAY overlap the item in front's player controls.
- **FR-013**: All captions and controls MUST wrap without causing page-level
  horizontal scrolling at viewport widths from 320px.

**Media lifecycle**

The required recording lifecycle (outline §4.1, simplified by D08/D12):

```mermaid
stateDiagram-v2
    [*] --> Preview: shown as neighbour or hidden
    [*] --> Paused: in front on first load (no video data requested)
    Preview --> Paused: brought to front (player created, position restored)
    Paused --> Playing: visitor presses play
    Playing --> Paused: pause or end
    Paused --> Preview: another item selected (position saved, player removed)
    Playing --> Preview: another item selected (position saved, player removed)
    Paused --> Error: load fails
    Playing --> Error: load fails
    Error --> Paused: retry
    Error --> Preview: another item selected
```

- **FR-014**: Only the item in front MAY have a video player; every other
  recording MUST be represented by a static poster with no video source
  attached, no data requested and no decoder in use. The player MUST offer
  the browser's native controls (play/pause, seeking, volume and mute where
  supported, and full-screen).
- **FR-015**: A recording MUST NOT start playing without an explicit play
  action, including on first display, on selection and after restoring a
  position. Any autoplay or looping set for the recording elsewhere on the
  site MUST NOT apply in the gallery.
- **FR-016**: When a recording leaves the front, the gallery MUST save its
  valid position for this visit, stop it, detach its source and remove its
  player. A position MUST NOT be overwritten by an uninitialised zero.
- **FR-017**: When a recording returns to the front, the gallery MUST restore
  its saved position, limited to the playable range, and remain paused. If
  seeking is unsupported it MUST start from the beginning. Late events from a
  previous selection MUST be ignored.
- **FR-018**: A recording shown in front on first page load MUST NOT download
  video data until the visitor plays it; a recording brought to the front by
  the visitor MAY request its metadata so that a saved position can be
  restored.
- **FR-019**: Remembered positions MUST be kept only for the current page
  visit; nothing is stored persistently.
- **FR-020**: When the gallery is removed (navigation, data change), any
  player MUST be stopped and released; no audio or playback may continue.
- **FR-021**: On a recording load or playback failure, the poster and caption
  MUST remain, an accessible error with retry and a direct link to the video
  file MUST be shown, layout MUST NOT shift and navigation MUST remain
  available.
- **FR-022**: The item in front MUST offer full-size viewing: images through
  the existing image viewer; recordings through the player's native
  full-screen control. There MUST never be two players for the same gallery.

**Interaction and accessibility**

- **FR-023**: Visitors MUST be able to select an item by its visible
  neighbour preview, by its indicator, or by previous/next (one step at a
  time). At the first and last item the corresponding control MUST be
  visibly disabled and inert while remaining focusable.
- **FR-024**: Left/right arrow keys MUST change selection only while focus is
  on gallery navigation or a neighbour preview, MUST NOT wrap, and MUST NOT
  be intercepted inside the video player.
- **FR-025**: The gallery MUST be a labelled figure named by its title. Each
  neighbour preview and indicator MUST be a button whose accessible name
  identifies the item position, media type and name; the current indicator
  MUST be marked as current. Recordings MUST NOT be placed inside buttons.
- **FR-026**: Selection by the visitor MUST be announced once through a polite
  live region (position, media type and name). Nothing is announced on page
  load or during playback.
- **FR-027**: Images MUST keep their existing alternative text; recordings
  MUST keep an accessible title and their caption. Decorative poster images
  inside an already-named button MAY have empty alternative text.
- **FR-028**: Tab order MUST follow original item order. When the activated
  neighbour preview disappears because it moved to the front, focus MUST move
  to the item now in front without scrolling the page; previous/next and
  indicators MUST keep focus after use.
- **FR-029**: Selection MUST NOT depend on hover or animation, and the gallery
  MUST NOT advance automatically.
- **FR-030**: Without scripting, every item MUST be shown in order with its
  name and caption; images MUST link to their full-size file and recordings
  to their video file. The interactive stage, including any initial
  server-rendered video player, MUST be hidden. A video-first gallery MAY retain
  its initial `<video preload="none">` in the hidden server HTML; its poster
  link MUST be visible and no video data may be requested without scripting.

**Authoring and integration**

- **FR-031**: Authors MUST be able to opt a section's existing images and
  recordings into one gallery with a stable group identifier, title, optional
  device label and ordered items, by reference and without copying assets.
- **FR-032**: Media not explicitly grouped MUST keep its current presentation
  unchanged; grouped items MUST NOT also appear separately in the same section.
- **FR-033**: Group data MUST be validated: unique items, positive dimensions,
  non-empty sources, alternative text for images, a poster for every
  recording, and at least two authored entries. `ProjectGallery.id` MUST be
  non-empty and kebab-case and unique within the project. `deviceLabel`, when
  present, MUST be plain text. Problems MUST be reported by automated content
  checks. After validation, zero or one valid item MUST use the FR-038
  runtime fallback, while an invalid item is omitted rather than breaking the
  page.
- **FR-034**: When group data changes while displayed, the same item MUST stay
  in front if still present; otherwise the nearest valid position is selected,
  any removed recording's player is released and its remembered position
  discarded.
- **FR-035**: The lease-balance case study's "The result" section MUST present
  its existing mobile screenshot and the existing mobile lease recording as a
  two-item gallery titled "Choose leases and inspect balances", device label
  "Mobile", with their existing captions and alternative text unchanged.
- **FR-036**: The feature MUST NOT add a public route, any new npm dependency
  (runtime or development) or change to existing page addresses, metadata, headers or caching.
- **FR-037**: Opt-in usage and the gallery's fixed behaviours MUST be
  documented for authors.
- **FR-038**: Presentation MUST follow the number of valid items: none
  renders nothing; one uses the existing single image or recording
  presentation without stack or navigation, and a single recording still
  follows FR-015 (no autoplay, no looping, native controls); two or more form
  the stack. This applies equally to image-only, recording-only and mixed
  groups.

### Key Entities

- **Media gallery group**: an author-defined, ordered set belonging to one
  case-study section — stable identifier, title, optional device label, items.
- **Gallery item**: a reference to one existing project image (with its
  dimensions, alternative text, caption and optional full-size version) or one
  existing recording (with dimensions, poster, title and caption), plus an
  optional display name. The display name is not the recording's existing
  device label.
- **Selection state**: which item is in front, for one gallery on one page
  visit.
- **Remembered position**: the last valid playback position of each recording
  in one gallery, for the current page visit only.

## Acceptance criteria

IDs preserve the outline's AC01–AC20 for traceability; pass conditions are
updated where a decision changed them. AC21–AC23 are added for the
no-script requirement, the integration and visit-only positions. Verification layers and evidence are defined in
[plan.md](plan.md) and [quickstart.md](quickstart.md).

| ID   | Scenario                            | Pass condition                                                                                                                                                                                                                                                                                             | Requirements                   |
| ---- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| AC01 | Three portrait images               | Item in front fully visible and centred; earlier neighbour on the left and later on the right, behind it at 90% scale, overlapping it by about 35% of the narrower item's width where the gallery is wide enough for that starting overlap; stage no taller than one fitted image of equal aspect ratio    | FR-002–004, FR-009             |
| AC02 | Five or more mixed items            | At most three visible at every tested width; all items reachable in original order; no duplicates; stage height constant                                                                                                                                                                                   | FR-004, FR-007, FR-009, FR-023 |
| AC03 | Select a background image           | It comes to the front; title unchanged; item name, caption and count update                                                                                                                                                                                                                                | FR-001, FR-006, FR-023         |
| AC04 | Select a background recording       | Before selection its poster shows a play indicator; after selection it is a player with native controls, paused until explicit play, with no autoplay or loop even when the recording autoplays elsewhere                                                                                                  | FR-005, FR-014, FR-015         |
| AC05 | Switch away mid-playback            | Playback and audio stop; player and source removed; position retained                                                                                                                                                                                                                                      | FR-016                         |
| AC06 | Return to a recording               | Position restored within ±1s for a seekable recording; still paused                                                                                                                                                                                                                                        | FR-017                         |
| AC07 | Rapid navigation between recordings | Only the current item has a player; no stale seek or play, overlapping audio or uncaught errors                                                                                                                                                                                                            | FR-014, FR-017                 |
| AC08 | Untouched recording                 | No requests for its video file while it has never been in front; poster requests permitted; initial in-front recording requests no video data before play                                                                                                                                                  | FR-014, FR-018                 |
| AC09 | Narrow and wide containers          | At 320, 375, 640, 900 and 1200px viewports and in the case-study column: stage fits, item in front uncropped, no page-level horizontal overflow, visible neighbours expose ≥ 44px; navigation controls and indicators have ≥ 44×44px pointer targets                                                       | FR-006, FR-009–011, FR-013     |
| AC10 | Mixed aspect ratios                 | No stretching or cropping; stage height constant across selection; player controls not overlapped; neighbours reduced where needed                                                                                                                                                                         | FR-002, FR-009, FR-011, FR-012 |
| AC11 | Keyboard and screen reader          | All items reachable via labelled controls in order; nothing announced on load; each selection announced once; no hidden focus targets; arrow keys inside the player unaffected; focus kept or transferred without page scroll                                                                              | FR-023–028                     |
| AC12 | Reduced motion                      | Selection works with no animation                                                                                                                                                                                                                                                                          | FR-008, FR-029                 |
| AC13 | Empty, one, two items               | For image-only, recording-only and mixed groups: empty renders nothing; one uses the existing single presentation and a single recording neither autoplays nor loops; two forms a valid stack without empty or duplicate cards                                                                             | FR-007, FR-038                 |
| AC14 | End of gallery                      | Finite navigation; previous disabled at first, next at last, both remaining focusable; no wrap                                                                                                                                                                                                             | FR-023, FR-024                 |
| AC15 | Missing media or metadata           | Error or neutral preview keeps layout stable; other items selectable; unseekable resume restarts at zero; invalid data reported by content checks and omitted at runtime                                                                                                                                   | FR-005, FR-017, FR-021, FR-033 |
| AC16 | Image viewer                        | Correct full-size image opens; closing restores focus to the opener and keeps gallery state                                                                                                                                                                                                                | FR-022, FR-028                 |
| AC17 | Full-screen video and unmount       | Full-screen uses the same single player; position kept on exit; after navigation away no player is playing                                                                                                                                                                                                 | FR-020, FR-022                 |
| AC18 | Existing pages unchanged            | Non-opted-in images, recordings, captions, navigation and theme unchanged on every case-study page; no new public route                                                                                                                                                                                    | FR-032, FR-036                 |
| AC19 | Server render and loading           | Initial page contains the gallery with reserved height and usable controls; no layout shift from the gallery; no console errors or failed script chunks                                                                                                                                                    | FR-009, FR-030                 |
| AC20 | Data changes                        | Same item kept when present, otherwise nearest valid; removed recording stops; stale position discarded                                                                                                                                                                                                    | FR-034                         |
| AC21 | Scripting disabled                  | All items, titles and captions shown in order; links to full-size images and video files; no video data requested. A video-first SSR player may remain in the hidden DOM with `preload="none"`.                                                                                                            | FR-004, FR-030                 |
| AC22 | Lease-balance integration           | "The result" shows one two-item gallery titled "Choose leases and inspect balances" (Mobile): the existing screenshot, then the existing recording, with existing alt text and captions verbatim; the screenshot no longer appears separately; both assets come from their existing sources with no copies | FR-031, FR-032, FR-035         |
| AC23 | Visit-only positions                | Remembered positions survive switching within the page but not a reload or a new visit; the gallery writes nothing to persistent browser storage                                                                                                                                                           | FR-019                         |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In the lease-balance "The result" gallery, the stage (the media
  area, excluding title, caption and controls) is no taller than the
  existing single mobile screenshot's rendered image height (±1px) at 375×800
  and 1200×900 viewports, at baseline.
- **SC-002**: In every tested scenario, zero instances of two recordings
  playing at once and zero recordings starting without a visitor action.
- **SC-003**: Zero video-file requests for recordings never brought to the
  front, across load, scrolling and image selection.
- **SC-004**: Returning to a recording restores its position within one
  second in 100% of tested seekable cases.
- **SC-005**: Zero layout shift attributable to the gallery from first paint
  through media load and selection.
- **SC-006**: Every item in every tested gallery is reachable and
  identifiable using only a keyboard and using a screen reader.
- **SC-007**: Zero visual or behavioural regressions on case-study pages that
  do not opt in.
- **SC-008**: All 23 acceptance criteria pass, or any not passing is reported
  with evidence as a limitation for explicit owner acceptance.

## Assumptions

All assumptions are owner-ratified on 2026-12-12. The decision log records
rationale, source advice and reversibility.

- **A-01 (D04)**: Stage height combines the site's existing image basis
  (32rem) and video basis (75% of viewport height) rather than 640px.
- **A-02 (D05)**: "Readable" means every item in the gallery, when in front,
  would keep at least 75% of its solo width (worst case, evaluated once per
  gallery and width); overlap increases before size reduces.
- **A-03 (D06)**: Three visible items maximum; layout values are fixed, not
  author-configurable, in this version.
- **A-04 (D07, D10)**: No swipe; no custom video viewer.
- **A-05 (D08)**: The recording in front on first load downloads nothing
  until played (existing site convention), a small departure from the
  outline, which preloads metadata for every active recording.
- **A-06 (D11)**: "Disabled" end controls remain focusable so focus is never
  lost.
- **A-07 (D13)**: No captions-track or transcript fields are added; current
  recordings have no audio. Wider text-alternative policy for recordings is a
  separate site-wide matter (observation O3).
- **A-08 (D15)**: Placing the already-published mobile lease recording on the
  lease-balance page is assessed as a presentation change with an
  **evidential risk**. "The result" states a ~30ms on-demand balance. The
  screenshot caption disclaims timing, and the desktop recording disclaims
  speed, but the mobile recording's caption does not. A visitor could read the
  recording as performance evidence. Before publication the owner chooses:
  (a) accept the verbatim caption; (b) approve a qualifier such as the
  desktop caption's wording (a copy change); or (c) place the gallery in
  another section. Local implementation uses (a) and does not change copy.
- **A-09 (D16–D18)**: Test-only scenarios use non-production fixtures and a
  synthetic test clip; Safari evidence combines automated WebKit runs and a
  manual Safari/iOS pass.
- **A-10**: Remembered positions are per gallery instance and page visit;
  returning to the same page later starts fresh.
- **A-11**: The existing site theme, image viewer and case-study layout are
  stable dependencies; 003 work on the base branch is retained.
- **A-12 (D09)**: The gallery uses its own active-recording player rather
  than reusing the existing player inside the stack, a departure from the
  outline's "reuse existing video player" flow, to avoid changing every case
  study's video behaviour. The single-item fallback does reuse the existing
  player, with autoplay and looping disabled (D24).
- **A-13 (D12)**: All items are present in the initial page; items beyond
  the neighbours are hidden with scripting available and shown in order
  without scripting. A recording in front on first load has a paused
  player that requests no video data, a departure from the outline's "no
  player during server rendering".
- **A-14 (D14)**: Invalid group data is reported by automated content checks
  and omitted at runtime rather than failing the page.
- **A-15 (D25)**: No group-level caption; each item's own caption is shown.
