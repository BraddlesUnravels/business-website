# Work Record — 005 Button Architecture Research

**Assignment:** `005-button-architecture-research`  
**Owner:** Frontend Specialist  
**Status:** Complete — superseding revised clarification  
**Baseline:** `cb8d6a944ad827a9f6058c32617138a8ada62852`

**Branch:** `feat/004-button-centralization-and-restyle`

## Superseding decision

The earlier style-recipe recommendation is superseded. The current owner
direction is controlling: every **reused in-scope button type** gets its own
component file; there is no generic multi-variant button and no shared
style-recipe file. Modal buttons and diagram tabs remain excluded. The header
home link is a one-off control and remains in `site-header.tsx`; the plan
must not extract it.

Each new component should own presentation and a fixed semantic root. Callers
should retain the destination, label, state, handlers, QRL ordering and
feature-specific geometry. Separate component files are needed for distinct
types, while link and command types must not be polymorphic variants of one
root. One-off controls stay in their current owner; this is a reuse boundary,
not a component-for-every-occurrence rule.

## Current plan assessment

The revised plan is consistent with the current spec and has no material
architectural mismatch:

- The scope is limited to in-scope reused types; modal buttons and diagram
  tabs are outside migration.
- The plan retains fixed native roots and caller-owned behavior.
- The example `primary-action-link.tsx` and
  `supporting-action-link.tsx` are plausible, but live reuse—not visual-role
  similarity alone—must determine final types.
- The plan explicitly leaves the B/L home mark in the existing header owner
  and does not propose `home-button.tsx`.
- It permits each genuinely reused link or command type to have a dedicated
  file and one-offs to remain local.

The live inventory still needs implementation-time grouping. It should not
assume that every action with similar Tailwind classes is the same button
type. Conversely, repeated uses with the same semantic root and role, such as
the primary consultation/phone anchors or repeated supporting repository,
email or project links, are candidates only if their actual markup/props are
equivalent enough to share safely.

## Per-type boundaries and caller contracts

- **Primary action links:** consultation and phone are confirmed primary
  actions. The live consultation anchors and phone `<a>` use fixed
  destinations and ordinary navigation. A dedicated primary-link component
  may own the shared root, visual presentation and anchor attribute contract,
  while callers supply `href`, visible label and layout classes. Preserve
  `/` versus `mailto`/`tel` behavior and do not introduce click handlers.
- **Supporting action links:** process, repository, email, demo-evidence,
  not-found and selected-project navigation are supporting or utility
  candidates. They may need separate reused types if geometry, target
  behavior or icon markup differs. `github-repo-button.tsx` currently
  exposes one mismatched button-typed props contract while rendering two
  anchor variants; a migration must use an anchor contract and should not
  preserve that mismatch.
- **Home mark:** `BL` is currently in `site-header.tsx` and must become
  `B/L` without extracting a component solely for this one occurrence.
  Preserve the `/` Qwik `Link`, visible text, accessible name and bordered
  mark presentation in the existing owner.
- **Mobile menu:** `mobile-nav-menu.tsx` owns one native toggle plus menu
  state, `aria-expanded`, `aria-controls`, changing accessible name,
  Escape/outside-click/focus behavior and menu `Link`s. It is not repeated,
  so it should remain local. A component may own only presentation if a
  genuine reused toggle type is later found; it must not absorb state or
  handlers.
- **Gallery controls:** `gallery-controls.tsx` and `gallery-stage.tsx`
  are repeated gallery control implementations. Previous/next, indicators
  and previews are recognisable but contract-different native-button types,
  not variants of a generic button. If live reuse justifies extraction, use
  dedicated files for fixed control types that preserve data attributes,
  `aria-current`/`aria-disabled`, 44×44 geometry, synchronous-first
  `SyncQRL`/`QRL` pairs and gallery-owned state. The gallery owner must keep
  selection, stale-request guards and preview focus. Do not extract the
  active image `<a>` or no-script fallback.
- **Demo submit:** the one project demo submit is a native `type="submit"` in
  a Qwik `Form` with `reloadDocument`, `routeAction$`, disabled/pending text
  and server 404/503/302 behavior. Because it is not repeated, the plan should
  leave it with the route owner. If a future component is used at repeated
  submit callers, it must remain submit-capable and receive no navigation or
  pending-state ownership.
- **One-off native commands:** carousel pause, back-to-top, image-wrapper
  view-full-size and modal-adjacent retry/actual-size controls have distinct
  state/geometry contracts and are not proven repeated types. They remain
  local, except for genuinely reused in-scope patterns that are confirmed by
  inventory. `Modal.Close`, modal buttons and diagram tabs are never targets.

## Props and forwarding

Use a fixed native root and explicit props derived from Qwik's anchor or
button attributes. Do not extend `HTMLAttributes<HTMLButtonElement>` for an
`<a>` as the current GitHub component does. Preserve valid optional values,
for example caller-supplied `undefined` optional rel/target/class values,
and merge presentation with caller layout carefully. `class` belongs in the
anchor/button contract rather than a hidden style catalogue. Forward only
props that the fixed semantic root can receive and retain; caller-owned QRL
handlers stay on caller markup or are passed through as typed props.

Event forwarding must not change Qwik event order. Gallery handlers need
`prepareSelection$` before `handleSelection$` on click and keydown. Do not
move synchronous prevention or stale-generation guards into a presentational
wrapper. Form submission must retain native reload/action behavior.

## Alternatives and source-backed risks

1. **Generic polymorphic button:** rejected. It would conflate anchors,
   native buttons, Qwik `Link`, `Modal.Close` and gallery state. The public
   contract can only be safe with fixed link/button roots.
2. **Shared style-recipe file:** rejected by the superseding owner decision.
   Presentation reuse alone would not satisfy a dedicated component file for
   each reused type and could obscure semantic ownership.
3. **Extracting one-offs:** rejected. The header mark, mobile toggle and demo
   submit are not proven repeated types; extracting them adds API and file
   churn without the reuse case. They still receive restyling only where the
   feature authorizes it.
4. **Wrapping gallery/tab/modal controls:** high-risk and excluded. Gallery
   wrappers could alter DOM, data attributes, event order or 44×44 focus
   contracts; modal close wrappers could lose headless dismissal/focus
   restoration; diagram tabs could break synchronous keydown or no-script
   markup. Thus modal/diagram work remains untouched.
5. **Qwik/SSR risk:** components must not add eager browser tasks or serialized
   state. In the raw SSR response, preserve link/button roles, accessible
   names, `aria-*`, `noscript` classes and reading order. Class-only
   presentation is static and fits resumability, but replacing a feature
   element or handler would not.

## Material mismatch

No material mismatch remains between the revised plan and the current
specification. The plan correctly:

- limits per-type files to reused in-scope types;
- forbids a generic variant API and shared style-recipe file;
- keeps caller-owned destinations, state and handlers;
- excludes modal buttons and diagram tabs;
- keeps the B/L mark update in the existing header owner.

The remaining plan gate is implementation inventory: it must prove each
proposed component is genuinely reused and document one-offs/exclusions
before adding files. Exact grouping of repository, email and supporting
links is not established by the plan and must follow live source contracts,
not role labels alone.

## Research and verification record

Reviewed the current clarified 005 `spec.md` and `plan.md`, including the
final consistency edits that limit dedicated files to reused in-scope types
and keep the header home link in its existing owner; live Qwik source for the callers
above; approved specifications 001, 003 and 004; the constitution, repository
instructions, development-standards index, and available `agent-operation`,
`readability`, `testing`, `ui-and-state`, `optional-values` and `typescript`
standards. The standards index records `review-iteration` and `api-contracts`
as referenced but not supplied; their contents were not inferred. No
application code or feature artifact was edited. No tests, builds or browser
checks were run, as required for this read-only research assignment.
