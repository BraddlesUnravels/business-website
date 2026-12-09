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
`#151c29` and its two radial layers. Confirm all other properties and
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

**Decision**: The server initially renders all examples sequentially without
inert tabs. After client enhancement, expose a true tab interface and one
selected panel. A Qwik visibility task is a candidate for activating the
enhancement; prove it with the built runtime before relying on it. If focus
has already entered a panel, enhancement must preserve that panel and focus.
Each instance owns selection and derives document-safe SVG and ARIA IDs from
Qwik `useId()` and stable indexes, not caller-provided IDs.

**Rationale**: Sequential content works without JavaScript and while its
activation is delayed. `src/components/ui/media-player.tsx` already uses
`useId()`. The reference's pressed buttons and HTML replacement are not a
complete tabs pattern.

**Alternative**: A server-rendered first panel and non-functional tabs hide
the remaining examples when JavaScript is unavailable.

## Narrow screens

**Decision**: Evaluate a proportional canvas in a locally scrollable,
keyboard-focusable region, including inspection at native artwork size. This
is a candidate, not an accepted design: check pointer, touch, keyboard,
focus, label readability and page overflow at 320 and 375 or 390 CSS pixels.
If it is too complicated or fails usability checks, record evidence and seek
the owner's decision before adopting specific mobile views.

**Rationale**: The 500-unit canvas scales to roughly 280 CSS pixels in the
current 320px content container, making 10px artwork labels roughly 5.6px.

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
