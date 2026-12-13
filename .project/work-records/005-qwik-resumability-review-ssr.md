# Work Record — 005 Qwik Resumability Review

**Assignment:** `005-qwik-resumability-review`  
**Owner:** SSR Specialist  
**Status:** Complete; revised for final 005 decisions  
**Base:** `cb8d6a944ad827a9f6058c32617138a8ada62852`  
**Candidate reviewed:** the repository remains at
`cb8d6a944ad827a9f6058c32617138a8ada62852`; no feature code or artifact
edit was made.

Read-only assessment only. No build, test, application code, feature
artifact, or record other than this handoff was changed. The pre-existing
`.github/workflows/release.yml` edit was preserved.

## Revised design boundary

The current owner decisions, reflected in `spec.md` and `plan.md`, are:

- Each in-scope button type reused across the site gets one dedicated
  component file. In-scope one-off controls remain with their current owner;
  a one-off is not extracted solely to create a file.
- There is no generic multi-variant button and no shared style-recipe file.
  Link and command components are separate fixed-root components.
- Modal buttons and diagram-component tabs are explicit exclusions. Do not
  propose, migrate or edit them. They remain untouched and require only
  preservation checks.
- The header home link is not extracted as a one-off component. The existing
  `site-header.tsx` owner updates it to the bordered `B/L` mark while
  retaining `Link href="/"`, accessible operation and no extra call to action.
- Per-type components own presentation and fixed markup. Existing callers
  retain destinations, labels, state, handlers, QRL/event arrays, `aria-*`,
  IDs, data attributes and state transitions.

## Runtime and response boundary

This is server-rendered Qwik/Qwik City with resumable handlers, not React
hydration or static SSG. `vite.config.ts` enables Qwik City;
`src/entry.ssr.tsx` uses `renderToStream` and `lang="en-AU"`.
`src/routes/layout.tsx` gives ordinary routes public cache policy
`max-age=5, stale-while-revalidate=3600`; 005 must not alter it.

A per-type component is compatible if the server renders the same fixed
native root and public attributes and Qwik can resume existing listener
metadata. The component must not add nested interactive elements, private
state, browser-only branches or eager work.

## Direct requirements versus implementation advice

### Direct established requirements

- **005 FR-001/FR-003/FR-007/FR-010/FR-011**: one file per reused in-scope
  type, no generic variant component, live inventory, one-off ownership,
  semantic/usable restyle, bordered `B/L` in the existing owner, and
  preservation of modal/diagram exclusions.
- **005 FR-004/FR-005/FR-006**: preserve copy, placement, destinations,
  link/button/form semantics, handlers, keyboard/focus and applicable state.
- **001**: preserve destinations, menu/media/demo behavior, fonts and visible
  focus; support 320px reflow
  (`specs/001-cobalt-slate-theme/spec.md`, FR-004–008).
- **003**: initial SSR contains all diagram content and the first tab;
  no-script content is sequential, and resumable tab handlers keep the
  synchronous-first keydown contract. This is preservation-only for 005
  (`specs/003-diagram-exhibit/contracts/exhibit.md`;
  `specs/003-diagram-exhibit/research.md`).
- **004**: preserve initial gallery markup and geometry, 44px targets,
  finite navigation, active preview/lifecycle, focus, live region and
  no-script fallback
  (`specs/004-stacked-media-gallery/contracts/gallery-ui.md`;
  FR-023, FR-028, FR-030).

### Advice for implementation

These are evidence-based implementation constraints, not separate owner
requirements: rebuild a live-source inventory before adding files; prefer
literal Tailwind classes discoverable at build time; use named domain props;
and forward caller-owned attributes explicitly rather than asserting
button-shaped props onto a link or introducing a polymorphic root.

## Included caller boundaries

### Links and commands

Navigation anchors and Qwik `Link`s remain links. A link-root component may
forward `href`, `target`, `rel`, `download`, `aria-*`, `class`, local layout
props and caller-owned `onClick$` QRL callbacks. It must not add script-
driven navigation or handlers.

Native commands remain `<button type="button">` unless their existing type
is submit or another explicit semantic. A command-root component may accept
typed native button attributes and QRL listeners, but must not own or
recreate caller state. The live `GithubRepoButtonProps` mismatch (button
HTML attributes while rendering an anchor) is not a contract to preserve;
an anchor-specific prop contract is safer if that component is in scope.

### Gallery controls

Gallery controls are included controls for restyling, but state and QRL
contracts stay gallery-owned:

- Preserve native preview, indicator, Previous and Next buttons, 44x44
  targets, `aria-disabled` end states, `data-gallery-*` values, and
  `prepareSelection$` before `handleSelection$` in click and keydown arrays.
- Preserve the DOM sequence guard, stale-work rejection, active-slot focus,
  live-region update, and leaving/returning recording lifecycle.
- Preserve all items in SSR, hidden inactive items and the separate
  `noscript:` fallback. A visual component must not wrap or duplicate gallery
  media, measurement or sequence state.

Moving event arrays or synchronous preparation into a visual component
would change the resumability boundary even if the resulting CSS matched.

### Mobile menu

The mobile toggle is a native server-rendered command with `aria-expanded`,
`aria-controls`, a 44px target, Escape, outside-focus close and focus return.
It is an extraction candidate only if the live inventory identifies it as a
reused in-scope type; otherwise it remains a one-off in
`mobile-nav-menu.tsx`. No component may move `menuOpen`, `menuRef`,
`buttonRef`, `closeMenu`, or document/focus listeners. Menu entries remain
Qwik `Link`s.

### Native server form

The protected demo remains a Qwik City `Form` with `reloadDocument`,
`action={demoAccess}`, native `type="submit"`, and caller-owned
`isRunning/failed` values. Restyling may use a dedicated submit command
component only if the live inventory makes that type genuinely reused.
It must not add `preventDefault`, client navigation, eager handlers or
substitute copy/state.

Server behavior remains 404 for wrong slug, 503 for missing config and
302 for configured access. No shared cache or submit behavior should change
this boundary.

### Header and ordinary links

The header home link remains in `site-header.tsx`: update existing `BL`
text/presentation to bordered `B/L`, preserve `/`, accessible name and
keyboard/pointer behavior. This is explicitly not a component extraction.

Other ordinary inline/project/media links remain ordinary links unless the
live inventory identifies a genuinely reused action-link type. Keep actual
destinations and no-script availability.

## Modal and diagram exclusions: preservation-only

Do not change or propose migration for:

- `Modal.Close` in image viewer/message dialog, including `bind:show`,
  `type="button"`, `autofocus`, backdrop/Escape/close state and opener
  focus restoration.
- Diagram tabs and tab panels, including `role="tab"`,
  `aria-selected/controls`, roving `tabIndex`, `sync$`-first keydown,
  lazy selection, selected index/IDs and `noscript` sequential fallback.

They are verification baselines, not candidates. Tests should prove absence
of feature-caused changes.

## Qwik prop and forwarding constraints

- Props are explicit and fixed to the semantic root; do not offer a generic
  `as`/polymorphic root combining anchors and buttons.
- Link props belong in an anchor/Link contract. Preserve `href`, `download`,
  `target`, `rel` and caller QRL `onClick$`.
- Button props belong in a native/submit contract. Preserve `type`,
  `disabled`, `aria-*`, `data-*`, `tabIndex`, refs and caller QRL arrays.
- Forward only public DOM-relevant values. Do not serialize private caller
  objects, signals, request data or server configuration into QRL props.
- `Slot` or children remain caller content. A component must not infer or
  replace labels, pending text or accessible names.
- Optional props follow exact optional semantics: preserve deliberate
  absence, zero/false/empty values and no truthy coercion of meaningful
  state.
- No eager `useVisibleTask$`, visibility task, browser-only render branch,
  dynamic class constructor or extra lazy chunk is needed solely for
  presentation. Keep static SSR markup and let existing handlers resume.

## Risk assessment

| Risk                                                     | Assessment | Consequence                                          |
| -------------------------------------------------------- | ---------- | ---------------------------------------------------- |
| Wrapper changes fixed root or adds nesting               | High       | SSR DOM, semantics or resume mismatch                |
| Event arrays/QRL state are moved or reordered            | High       | Gallery stale work or key scrolling regression       |
| Link/button prop contracts are conflated                 | High       | Invalid attributes, wrong semantics or lost handlers |
| Caller state is copied into presentation props           | Medium     | Duplicate owner, stale state or serialization risk   |
| Gallery data/sequence/geometry changed                   | High       | Wrong item, lost focus or media lifecycle error      |
| Demo submit loses `reloadDocument`/action/disabled state | High       | Access boundary or redirect failure                  |
| Excluded modal/tab files are migrated                    | High       | Explicit scope violation and behavior loss           |
| Header is extracted despite latest plan                  | Medium     | Design drift and one-off owner violation             |
| Cache/headers/metadata/routes change                     | Medium     | Contract or public cache regression                  |

## Evidence required before implementation acceptance

No tests or builds were run. Future verification should use the built Bun
application through HTTP and raw SSR first, then exercise the browser:

1. Check representative GET status, redirects, cache headers and raw HTML
   for ordinary routes, not-found, gallery, diagram and header markup before
   JavaScript. Repeat demo submission with test-only configuration for
   configured 302, absent config 503 and wrong project 404.
2. Verify initial fixed roots and public attributes in raw HTML, with
   no-script gallery/diagram fallbacks and first-selected tab state.
3. Verify first interaction and subsequent navigation: tab keydown and
   gallery click/key sync-first behavior, sequence-safe lazy work,
   mobile-menu Escape/outside/focus behavior and native form submission.
4. Verify gallery bounds, preview transfer, live region, player lifecycle,
   modal close restoration, 44px targets, responsive reflow, visible focus
   and reduced motion.
5. Verify modal buttons and diagram tabs have no diff beyond unrelated
   baseline work; this is a preservation check, not a migration check.

## Independent review handoff

- **Base/candidate:** base and candidate are both
  `cb8d6a944ad827a9f6058c32617138a8ada62852` for this read-only handoff;
  feature artifacts remain unimplemented.
- **Changed contract:** 005 limits per-type extraction to reused in-scope
  controls and removes the header-home component from the plan.
- **Acceptance focus:** preserve SSR, native semantics, caller-owned
  QRL/state, gallery/diagram/mobile/form boundaries, no-script output and
  cache policy. Modal/diagram controls remain untouched.
