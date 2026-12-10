# Research: Reusable diagram exhibit

**Status**: Planning decisions approved with the feature on 2026-12-10.
Local implementation is authorised but paused until the owner resumes work.
Based on `fce7af2ae7e2ab19b861a1ebb573ff1a812cd0d5` and the hash-verified
references in [spec.md](spec.md).

## Reference fidelity

**Decision**: The supplied HTML's final effective CSS cascade and SVG artwork
are the visual baseline, not the brief's summary of an earlier CSS layer.
The final outer exhibit uses `#171e2c` and `#465d76`, with a heading gradient
from `#232c3c` to `#1b2230`. The final selected tab uses the
`#333438`–`#262d37` gradient and gold `#efd778`; the final canvas has
`#151c29` and its two radial layers (dots and glow). Confirm all other properties and
specificity in the actual reference rather than assuming these are exhaustive.
The earlier brief's `#122238`, blue selected tab and `#111f34` canvas do not
describe the final cascade.

**Rationale**: Copying the summary would produce a visibly different result.
SVG colours, geometry, paint order, `Arial,sans-serif` labels and monospace
annotations remain authoritative independently of surrounding site tokens.
The prototype styles selection with `aria-pressed`; map those final selected
styles to the enhanced tab's `aria-selected="true"` state rather than copying
its selector, and verify both selected and inactive appearances.

**Alternative**: Adopt approximate existing theme colours. Rejected because
the requested comparison is to the reference's actual artwork and exhibit.

**Superseded for the chrome (developer decision 2026-12-10)**: The exhibit
chrome, active tab and backdrop use the nearest existing theme tokens instead
of reference hex values or exhibit-specific tokens. The backdrop is one fixed
CSS pattern (`.diagram-backdrop`) for every diagram rather than data-driven
canvas layers. SVG artwork colours remain data and keep the reference values.

## Rendering and data

**Decision**: Use one ordered, typed collection of drawing operations per
diagram. Treat connections as one operation kind with explicit ordered points.
Use separately positioned text for labels and annotations. Render inline SVG
from constrained data; never inject markup or arbitrary path strings. Define
the bounded authoring contract in [data-model.md](data-model.md).

**Rationale**: Ordered operations preserve layering, exact bends and gaps
without a hard-coded node layout; independent paint attributes prevent a
shape's fill transparency from fading its text. Source examples use only
rectangles, circles, text and straight or elbow paths.

**Alternatives**: Pre-rendered SVGs lose data-driven reuse; fixed node templates
cannot describe free annotations; automatic layout loses exact placement.

## Interaction and server rendering

**Decision** (developer decision 2026-12-10, superseding the planned
visibility-task enhancement): The server always renders the tab interface for
multiple examples: one labelled tablist and one `role="tabpanel"` per example,
with the first selected. Qwik resumability loads the click and keydown
handlers on first interaction, so no visible task, enhancement flag or
browser-only branch is needed. A single example renders without tabs; an empty
set renders nothing. Without scripting, a Tailwind `noscript` variant
(`@media (scripting: none)`, defined in `src/theme/theme.css`) hides the
tablist and shows every panel in order, each with a heading that matches its
tab label. Inactive panels are hidden with a class rather than the `hidden`
attribute, because Tailwind's preflight `[hidden]` rule (`!important`) cannot
be overridden by utilities. A synchronous `sync$` handler prevents the tab
keys from scrolling the page, because lazily loaded handlers run too late to
call `preventDefault`; it ignores keys held with Alt, Control or Meta so
browser and assistive-technology shortcuts still work. The exhibit owns the
selected index; the tabs receive only labels and IDs, and each panel is
projected into a small panel wrapper, so resuming the tabs does not
serialise the diagram data. Each instance owns selection and derives
document-safe SVG and ARIA IDs from Qwik `useId()` and stable indexes, not
caller-provided IDs.

**Rationale**: One render path is simpler to read and test. All content is in
the initial response, and the fallback relies on a media feature rather than
JavaScript timing. Playwright's Chromium with JavaScript disabled matches
`scripting: none` (verified 2026-12-10). `src/components/ui/media-player.tsx`
already uses `useId()`. The reference's pressed buttons and HTML replacement
are not a complete tabs pattern.

**Trade-off accepted**: If JavaScript is enabled but the handler chunks fail
to load, the tabs remain visible and only the first panel is shown; the other
panels cannot be selected. Browsers that do not support the `scripting` media
feature show the tab interface without the fallback.

**Alternatives**: Sequential server rendering upgraded to tabs by a Qwik
visibility task (the previous implementation) required an enhancement state,
duplicated rendering branches and focus preservation during enhancement, and
was rejected by the developer as too complex. A `<noscript>` duplicate of the
content would repeat every diagram in the markup.

## Narrow screens

**Decision (developer decision 2026-12-10)**: The exhibit is fluid. It fills
the width available where it is placed, and the SVG scales from its
`viewBox` to fit, centred, up to 512 CSS pixels wide. The earlier candidate,
a keyboard-focusable local scroll region for native-size inspection, is
removed.

**Rationale**: One proportional layout is simpler and keeps the exhibit
usable wherever it is placed. At 320 CSS pixels the 500-unit artwork renders
about 268 CSS pixels wide, so 10px artwork labels are about 5.4px. The
developer chose fluid scaling knowing this; label legibility at narrow widths
remains an owner check, and specific mobile artwork needs the owner's
decision.

**Alternative**: Silently rearrange the artwork on mobile. Rejected because
the owner requested exploring proportional artwork first.

## Existing integration and validation

**Decision**: Compose the exhibit in `src/components/ui/home-page-header.tsx`,
use route owners in `src/content/catalog.ts`, and retain the existing homepage
text and actions. Put reference definitions in `src/content/diagram-exhibits.ts`
and the reusable component near existing UI components. A proposed focused
test set uses existing Qwik `createDOM`/Vitest and production Playwright; no
new dependency or public test route is planned. Render two full exhibit
instances in the same Qwik `createDOM` test and exercise selection in each
using its `userEvent` API; assert unique IDs and independent selected panels.
The production browser checks the real homepage instance and SSR/no-JavaScript
behaviour. Verify that the test render exercises the actual enhanced
component, not a stand-in; if Qwik's test environment cannot activate it,
record a blocker and seek an isolated fixture design before claiming success.

**Rationale**: `src/routes/index.tsx` already composes `PageHeader`; the
catalogue owns the three current paths. Browser tests are necessary for SSR,
resumability, focus and actual navigation, while data validation can be
tested cheaply at the lowest meaningful layer.

**Alternative**: A public fixture route would expand scope and change public
behaviour. Unit-only checks of IDs without exercising selection are inadequate.
