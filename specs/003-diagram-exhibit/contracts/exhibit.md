# UI contract: Reusable diagram exhibit

This approved contract describes observable behaviour; the data fields,
validation and defaults are owned by [data-model.md](../data-model.md).

## Initial and enhanced views

- The initial server response contains all diagrams, notes, descriptions and
  available links in order. Without JavaScript no non-working tab controls
  appear and all content remains reachable.
- After successful enhancement, multiple diagrams have one labelled tablist,
  one tab per diagram and one visible selected panel. The first is selected
  initially unless retaining existing focus requires its containing panel.
  Tabs and panels reference one another; selected and hidden states match.
- Tab reaches the selected tab; Left/Right move with wraparound and
  automatically select, Home/End select first/last, and the next Tab moves
  to the selected panel itself (`tabindex="0"`), then through any inspection
  controls and link. This remains true when the link is absent. Pointer and
  touch select the same panel. Focus remains visible, including during
  delayed enhancement.
- Each diagram has a unique accessible name and description. Hide redundant
  decorative SVG parts from assistive technology without hiding the image's
  name or description. Connections' essential meaning appears in that
  description, not only in colour.
- Empty data renders no exhibit; a single diagram renders without tabs.
  Long labels and many tabs remain discoverable and reachable.

## Responsive and navigation

No unintended page-level horizontal overflow; any intentional local diagram
inspection area must itself be named, keyboard reachable and touch/pointer
usable. The proportional approach is evaluated first, including native-size
inspection; if it is too complicated or unusable, obtain the owner's decision
before adopting different mobile artwork.

A shown link is labelled and points to its verified intended destination.
If no approved destination is available, omit the link. Retain the note and
footer without an empty anchor.
