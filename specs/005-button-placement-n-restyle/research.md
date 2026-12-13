# Research: Button placement and restyle

**Status**: Revised specialist research and architecture review complete.
The owner approved the full specification and implementation scope on
2026-12-13. The current assistant is not the implementer. Baseline:
`cb8d6a944ad827a9f6058c32617138a8ada62852`.

## Verified baseline

| Fact                                                                                                                                                      | Evidence                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Bun 1.4.5 is the pinned package manager; Qwik/Qwik City are 1.20.4, TypeScript 6 and Tailwind 4.3.5.                                                      | `package.json`                                                                                                        |
| Site rendering and component conventions are Qwik/Qwik City SSR and resumability.                                                                         | `vite.config.ts`, `src/entry.ssr.tsx`; approved 001/003/004 plans                                                     |
| The source review counted 15 native button JSX occurrences and two modal close controls, plus button-styled anchors. Loops may render multiple instances. | `.project/work-records/005-ui-requirements-review-frontend.md`                                                        |
| Current style classes are distributed across homepage actions, modal actions, diagram tabs and gallery controls.                                          | Live-source review in the Frontend Specialist work record                                                             |
| Diagram tabs use tab semantics, roving focus and synchronous-first keyboard handling; they are preservation-only for 005.                                 | `specs/003-diagram-exhibit/contracts/exhibit.md`; `specs/003-diagram-exhibit/research.md`; SSR Specialist work record |
| Gallery controls preserve 44×44 targets, `aria-disabled` boundaries, ordered handlers, focus transfer and media lifecycle.                                | `specs/004-stacked-media-gallery/contracts/gallery-ui.md`; SSR Specialist work record                                 |
| The protected demo uses native Qwik City form submission and a server-side action.                                                                        | `src/routes/projects/[slug]/index.tsx`; SSR Specialist work record                                                    |
| The header home link is a Qwik City `Link`; the mobile menu, modals and media controls have established state owners.                                     | Frontend Specialist and SSR Specialist work records                                                                   |

## Decisions

### Reusable button components

**Decision**: Each button type reused across the site gets its own component
file, shared by its intended callers. Each component has a fixed semantic
root. Do not introduce a generic multi-variant button or a shared style-recipe
file. Leave one-off controls with their existing owner.

**Authority and rationale**: This supersedes the Frontend Specialist's
initial recommendation to use static style recipes. The owner explicitly
requested one file per reused button type so each shared button can be
maintained as a component. Link-root and command-root controls remain separate
so reuse does not conflate navigation and command semantics.

**Alternatives considered**:

- Shared style recipes without button components: do not satisfy the owner's
  explicit file-per-reused-button requirement.
- A generic multi-variant `Button`: conflicts with the owner's explicit
  direction and risks mixing anchor and command semantics.
- A separate file per occurrence: not required; one file is shared by every
  intended use of that button type.

### Explicit exclusions

**Decision**: Do not modify buttons inside modals or the tabs in the diagram
component. Keep their markup, styles and interaction behavior unchanged.

**Authority and rationale**: The owner explicitly excluded these control
families. The existing 001/003 contracts remain relevant as a preservation
baseline, not as migration targets.

### Theme and action hierarchy

**Decision**: Retain the current approved theme palette. Consultation and
phone actions receive primary emphasis. Process, demo-evidence, repository,
email, demo-submit and not-found actions receive supporting or utility
treatment. The header uses the bordered `B/L` mark.

**Rationale**: These are the owner's recorded answers in the spec
clarifications. Existing controls retain their locations, purpose and
destinations. No extra palette or public CTA is introduced.

**Alternatives considered**: A reference-specific button gold and the rough
outline's alternate primary/supporting mapping were not selected.

### Existing interaction ownership and Qwik boundaries

**Decision**: Per-type components own their button markup and presentation;
existing page/feature callers continue to own the user action, destination
and interaction state. Components use a fixed native root and typed props.
Do not add eager client tasks or change excluded modal and diagram controls.

**Rationale**: The button feature must not change Qwik SSR/resumability,
no-script output, gallery event ordering/media lifecycle, mobile-menu behavior
or native server form submission. The excluded modal and diagram controls
remain untouched.

**Alternatives considered**: A generic polymorphic root would mix anchor and
button attributes. Replacing a feature-owned control with a visual component
could change its Qwik event or accessibility contract; inspect and preserve
each existing boundary.

**Implementation evidence required**: Build the live inventory before
creating files. Group controls only when they are genuinely reused and have
compatible semantic roots, props and event contracts—not only similar class
names or visual roles. Forward explicit native-root props; do not copy state,
introduce eager tasks or move/reorder caller QRLs. In particular, gallery
`prepareSelection$` must remain before `handleSelection$`; preserve gallery
data attributes, bounds, focus and media lifecycle. Keep SSR roots and
no-script fallbacks intact. The mobile menu and native server form retain
their current owners and behavior. Modal buttons and diagram tabs are
preservation-only and must not be migrated.

### Data and dependencies

**Decision**: Add no data model, persistence, route, service or dependency.

**Rationale**: This feature changes only presentation of existing controls;
the application already has theme tokens, Qwik components, Tailwind and its
class-merge helper.

## Research handoffs

- [Frontend Specialist: control ownership and button components](../../.project/work-records/005-button-architecture-research-frontend.md)
- [SSR Specialist: Qwik rendering and interaction constraints](../../.project/work-records/005-qwik-resumability-review-ssr.md)

Both specialist records were updated against the owner's revised component
structure and exclusions. The Software Architect's fresh review remains
outstanding.

The `review-iteration` and `api-contracts` standards are referenced by the
standards index but were not supplied; their contents are not inferred.
