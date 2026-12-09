# Data model: Reusable diagram exhibit

**Status**: Internal authoring contract approved with the plan on 2026-12-10.
This is checked-in site content, not a storage schema or public API. The
implementation may choose local names, but must preserve these behaviours.

## Exhibit

- `Exhibit.heading`: required, non-empty plain text.
- `Exhibit.counter`: optional plain-text supporting label; omit it when absent,
  rather than claiming a fixed number of diagrams.
- `Exhibit.diagrams`: ordered array of `Diagram`; empty means no exhibit.
  Diagram identifiers are unique within this array.

## Diagram

- `Diagram.id`: required, non-empty, unique within the exhibit; used for
  authoring diagnostics, not inserted directly into DOM identifiers.
- `Diagram.tabLabel`: required, non-empty plain text; long text remains reachable.
- `Diagram.title` and `Diagram.description`: required, non-empty plain text
  conveying the title and essential relationships to assistive technology.
- `Diagram.canvas`: finite origin, positive finite width and height, and
  `CanvasStyle`; reference diagrams use `(0, 0, 500, 336)`.
- `Diagram.items`: ordered array of `Paint` and `Connection`. The sequence is
  the rendering order, including connections and annotations.
- `Diagram.note`: required plain-text note, with optional separately specified
  emphasis; no HTML. `Diagram.footerLabel` is required non-empty plain text.
- `Diagram.link`: optional `{ label, href }`; both non-empty when supplied.
  Permit site-relative paths and HTTPS destinations, not executable schemes.
  Omit absent, unavailable or unapproved destinations.

## Paint and connection

- `Paint.id`: required non-empty identifier, unique across the diagram's items.
- `Paint.kind`: `rect`, `circle` or `text`. Boundaries are rectangles; labels
  and annotations are independently positioned text.
- `Paint.geometry`: finite coordinates. Rectangles have positive width/height
  and non-negative corner radius; circles have positive radius. Text has
  position, plain-text content, family, positive size, weight, letter spacing
  and start/middle/end anchor; its `y` coordinate is the SVG text baseline.
  Support the source's families and bold weight.
- `Paint.style`: `PaintStyle` for fill, stroke and text. Text is a separate
  operation; do not apply a parent group opacity to it.
- `Connection.id`: required non-empty identifier, unique across diagram items.
- `Connection.points`: at least two finite ordered points; consecutive points
  must differ. Render each as a straight segment, preserving explicit endpoints
  and bends. `Connection.from` and `Connection.to` are optional item IDs;
  when present they must resolve within the same diagram. They describe a
  relationship, not a request for automatic positioning.
- `Connection.style`: `PaintStyle` for stroke, width and dash. An optional
  `Connection.arrow` has independently styled fill and opacity, a finite
  positive marker viewBox and marker dimensions, finite reference point,
  orientation, marker units, and an ordered triangle of finite points.
  The reference uses viewBox `0 0 10 10`, reference `(8,5)`, dimensions
  `6 × 6`, automatic orientation, stroke-width units and points
  `(0,0)`, `(10,5)`, `(0,10)`. Optional connection labels are separate text
  operations at supplied positions.

## Appearance

- `PaintStyle.fill`, `PaintStyle.stroke` and `PaintStyle.text`: independent
  optional colour and opacity. `PaintStyle.stroke` also supports non-negative
  finite width and a finite non-negative dash sequence; reject invalid dash
  patterns. The renderer must support the reference's `4 4` pattern.
- `CanvasStyle.background`: independent optional colour and opacity;
  `CanvasStyle.layers` is an ordered list of constrained radial gradients.
  Each specifies circle or ellipse, centre and extent, ordered colour/alpha
  stops with CSS-pixel or percentage positions, background tile size and
  repeat behaviour. Each layer and each stop also has independent optional
  opacity, defaulting to `1`; explicit `0` is preserved. The effective alpha
  at each stop is its colour's embedded alpha multiplied by its stop opacity
  and layer opacity before gradient interpolation and normal compositing.
  Allow omitted stops' positions and the default CSS
  gradient centre/extent so the source is reproducible. The first reference
  layer has `#9ebed521` at `.8px`, transparent at `.9px`, repeated in
  `17px × 17px` tiles; the second is an ellipse at `35% 10%`, from
  `#23374a66` to transparent at `75%`, sized `100% × 100%`. Preserve their
  source ordering and normal background blending. The contract permits no
  layers; layers must not change diagram text or shape opacity.
- A colour is a recognised existing theme role or a direct CSS hex colour
  (`#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`). A direct override wins over
  the named role if both are supplied. Do not accept arbitrary CSS/HTML.
- Every explicit opacity is finite and in `[0, 1]`; omission defaults to `1`,
  including for text and arrowheads. Zero is retained. Embedded hex alpha and
  explicit paint opacity multiply; normal compositing then combines the paint
  with the background. Omitted rectangle/circle fill or stroke means `none`;
  omitted text colour uses the site's `ink` role. Omitted connection stroke
  uses `ink`, with width `1`; omitted arrow means no marker. Omitted canvas
  background is transparent and omitted layers are empty. No broad group
  opacity may alter another paint operation.

## Reference mapping

All three canvases use `0 0 500 336`. Preserve the exact SVG sequence, geometry,
colours, text baselines, font properties and marker attributes in the supplied
brief; the following coordinates are an independent routing cross-check, not
a replacement for that source.

| Diagram      | Connection points (in drawing order)                                                            |
| ------------ | ----------------------------------------------------------------------------------------------- |
| Architecture | `(154,112) → (154,136)`; `(154,201) → (154,274) → (314,274)`; `(397,112) → (397,235)`           |
| Migration    | `(240,72) → (253,72)`; `(370,102) → (370,117) → (250,117) → (250,129)`; `(250,196) → (250,223)` |
| Security     | `(250,91) → (250,108)`; `(250,172) → (250,189)`; `(250,253) → (250,270)`                        |

Use the source's explicit rectangles, circles and text operations for the
remaining artwork. In particular, keep the Architecture dashed boundary and
shared-data annotation, Migration's gold bottom annotation, and Security's
two-line time-window annotation in their original paint order.

## Validation and state

Validate author-owned definitions before rendering: throw an explicit error
identifying the diagram and invalid field, and do not render that invalid
diagram; do not silently replace invalid values. Duplicate exhibit-level
diagram IDs are an exhibit-level error and must not render ambiguous diagrams.
The validation and Qwik server-render tests must confirm the error is surfaced
and not presented as a successful diagram. Static TypeScript types do not
replace runtime validation for uncertain data.

Each enhanced exhibit owns one selected index, initially the first diagram,
except when preserving focus during enhancement. Empty and one-item exhibits
have no tabs. Multiple instances must not share state or generated IDs.
