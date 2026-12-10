# UI contract: Reusable diagram exhibit

This approved contract describes observable behaviour; the data fields,
validation and defaults are owned by [data-model.md](../data-model.md).

## Server-rendered views

- The initial server response contains all diagrams, notes, descriptions and
  available links in order, and, for multiple diagrams, one labelled tablist
  with one tab per diagram. There is no enhancement step: the server always
  renders the tab interface and Qwik resumes its handlers on interaction.
- The first diagram is always selected initially, and only its panel is
  visible. Tabs and panels reference one another; selected and hidden states
  match.
- Without scripting (`@media (scripting: none)`) the tablist is hidden and
  every panel is shown in order with a heading matching its tab label, so no
  non-working tab controls appear and all content remains reachable.
- Tab reaches the selected tab; Left/Right move with wraparound and
  automatically select, Home/End select first/last, and the next Tab moves
  to the selected panel itself (`tabindex="0"`), then to the link. This
  remains true when the link is absent. Pointer and touch select the same
  panel. Focus remains visible.
- Each diagram has a unique accessible name and description. Hide redundant
  decorative SVG parts from assistive technology without hiding the image's
  name or description. Connections' essential meaning appears in that
  description, not only in colour.
- Empty data renders no exhibit; a single diagram renders without tabs.
  Long labels and many tabs remain discoverable and reachable.

## Responsive and navigation

No unintended page-level horizontal overflow. The exhibit fills the width
available where it is placed and the artwork scales proportionally to fit,
centred; there is no local scroll or native-size inspection region (developer
decision 2026-12-10). Diagram text renders at 10 CSS px or larger in any
canvas region at least 256px wide. A diagram may supply a compact layout of
the same words; both layouts are server-rendered and a CSS container query
shows the compact one below a 400px (25rem) region, so it works without
scripting and the hidden layout leaves the accessibility tree. Validation
rejects data that would render smaller text (developer decision 2026-12-10,
003-R4).

A shown link is labelled and points to its verified intended destination.
If no approved destination is available, omit the link. Retain the note and
footer without an empty anchor.
