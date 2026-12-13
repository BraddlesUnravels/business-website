# Work Record — 005 UI Requirements Review

**Assignment:** `005-ui-requirements-review`  
**Owner:** Frontend Specialist  
**Status:** Reviewed  
**Baseline:** `cb8d6a944ad827a9f6058c32617138a8ada62852`  
**Branch:** `feat/004-button-centralization-and-restyle`

## Scope and evidence

Read-only review against the rough outline
`/Users/radaskey/Downloads/button-centralisation-spec.md`, the live
`src/` implementation, approved specs 001, 003 and 004, and the repository
UI/state and testing standards. No implementation, feature-specification,
test/build or unrelated-workflow edit was made.

## Confirmed live requirements

1. **Navigation and commands keep distinct semantics.** Live navigation uses
   `a`/Qwik `Link` (for example
   `src/components/layout/site-header.tsx:19`,
   `src/components/ui/project-page/header.tsx:26`,
   `src/components/ui/project-page/related-links.tsx:24`) while commands use
   native `button` or the headless modal close control. Approved 001
   requires existing destinations and navigation/menu behavior to be
   preserved (`specs/001-cobalt-slate-theme/spec.md`, FR-004, FR-005,
   FR-007). This is an observable acceptance requirement.

2. **The diagram exhibit is a tab interface, not a visual button role
   rewrite.** `src/components/ui/diagram-exhibit/diagram-tabs.tsx:53-68`
   uses `role="tab"`, roving `tabIndex`, `aria-selected`, Left/Right,
   Home/End and panel association. Approved 003 requires arrow wraparound,
   automatic activation, visible focus and independent SSR/resume state
   (`specs/003-diagram-exhibit/contracts/exhibit.md`; FR-007).

3. **Gallery state and media lifecycle are approved observable behavior.**
   `gallery-controls.tsx:25-72` uses focusable `aria-disabled` end controls
   and 44px hit areas; `gallery-stage.tsx:50-88` owns neighbour previews and
   active-group focus; `gallery-video.tsx` owns player/error behavior.
   Approved 004 requires finite navigation, focus transfer, polite selection
   announcements, no-script fallback, player lifecycle and 44x44 targets
   (FR-005, FR-014–030 and AC09/AC11/AC14/AC16/AC21).

4. **Modal and image-viewer behavior must survive restyling.** The live
   image viewer uses `Modal.Close`, an actual-size toggle and retry control
   (`src/components/ui/app-modal/image-viewer.tsx:72-120`);
   `src/components/ui/app-modal/message-dialog.tsx:27` uses `Modal.Close`.
   001 FR-005 and SC-001 require existing media-viewer and focus behavior;
   004 AC16 requires focus restoration to the opener.

5. **Demo and mobile navigation remain recoverable server-boundary flows.**
   The protected demo is a native `Form` submit
   (`src/routes/projects/[slug]/index.tsx:104-112`), and the mobile menu
   uses `aria-expanded`, Escape, outside-click and focus return
   (`src/components/layout/mobile-nav-menu.tsx:70-103`). 001 FR-005/FR-008
   requires that submission/navigation behavior remain intact, including
   test-only demo configuration. The live pending label and disabled state
   are baseline behavior.

6. **Accessibility and reflow are acceptance obligations.** 001 FR-006/FR-007
   and SC-002/SC-003 require visible keyboard focus, reduced-motion support,
   no unintended clipping/overflow and existing usable target sizes.
   The UI/state standard requires semantic controls, visible focus and
   distinguishable state. The testing standard requires browser evidence
   for keyboard, focus, navigation and timing changes.

## Live inventory findings

The rough-outline count is supported by the baseline: 15 live
application-authored native `<button>` JSX occurrences and 2 live
`Modal.Close` occurrences, including loop/render sites. The outline table
otherwise omits no major live native-control category. Its static-snapshot
and package-version caveats are accurate and not runtime evidence.

Notable live details:

- `src/components/layout/site-header.tsx:19` is an unboxed `BL` Qwik
  `Link`, not the requested boxed B/L mark. The outline claims this is an
  owner request, but approved 001–004 specs do not establish that
  copy/mark change. It remains an owner decision.
- The homepage CTAs are two anchors using one shared emerald
  `homepageActionClass`
  (`src/components/ui/home-page-header.tsx:30-34`;
  `src/components/ui/homepage/sections.tsx:15-16`). This conflicts visually
  with the outline's proposed primary/secondary hierarchy, but no approved
  001 requirement fixes that exact hierarchy.
- Utility controls use emerald, grey/zinc and ink/brand palettes,
  including the technology-carousel pause toggle
  (`src/components/ui/technology-carousel.tsx:177-184`) and GitHub nav/repo
  anchors (`src/components/ui/github-repo-button.tsx:9-36`). These are
  restyle candidates, not evidence that their behavior may change.
- Gallery controls already have semantic names, 44px targets and
  aria-disabled boundaries; restyling must not replace these with native
  `disabled` or lose focusability.
- Diagram, gallery and modal controls have state-specific contracts that a
  generic visual catalogue must not erase.

Ordinary inline hyperlinks, project-card links, image-viewer fallback links,
native video controls and disclosure summaries should stay outside a
CTA-style migration unless the approved interaction contract changes.

## Requirement gaps / contradictions

1. **Exact gold, ice and surface values are unresolved owner decisions.**
   The outline proposes literal reference values and calls out a discrepancy
   with existing brand tokens. No approved 001/003/004 contract fixes these
   exact numbers. 001 requires reference-derived colors but does not settle
   the outline's `#efd778`/`#b5e7ff` proposal. Acceptance needs owner
   resolution and a final computed-style check.

2. **The B/L mark is not an approved behavior in 001–004.** The rough
   outline says owner request; that is not evidence in the approved
   artifacts. Do not add or remove B/L/B mark text until owner decision is
   recorded in feature scope.

3. **Primary/secondary CTA hierarchy is incomplete.** The outline proposes
   mappings for consultation, process, demo submit, 404 and repositories,
   but approved specs do not say which live actions are primary versus
   secondary. Owner approval is required.

4. **Exact geometry can conflict with existing constraints.** The outline's
   49px height, 7px radius, mobile padding, 39px header mark and exact
   breakpoints are reference observations or proposals. 001 permits reflow
   and existing target preservation, while 004 fixes gallery geometry.
   Use these numbers in acceptance only after owner approval.

5. **`SC-001` coverage alone does not prove correct migration.** It needs
   a live caller inventory and documented semantic exceptions, plus behavior
   checks. It should not prescribe component filenames or architecture.

6. **Generic pending treatment may conflict with baseline behavior.** The
   outline proposes disabled/pending states, but 001 says preserve existing
   loading/disabled behavior. Acceptance must separately cover the live demo
   submit, media loading/retry and gallery error states without inventing
   pending UI.

7. **Test commands and file lists are planning detail.** Browser/Playwright
   coverage is appropriate, but observable journeys and evidence layers
   belong in acceptance; exact commands and suite names belong in the plan.

## Acceptance criteria versus planning detail

### Keep as acceptance criteria

- Preserve existing destinations, routes, form submission, no-script
  fallbacks and access/demo failure behavior.
- Preserve navigation, modal, image, diagram-tab and gallery semantics and
  focus behavior.
- Preserve existing 44px/usable targets where implemented and add visible
  focus; no overflow or clipping at approved representative widths.
- Preserve gallery finite navigation, live-region behavior, focus transfer,
  media lifecycle and no-script fallback.
- Preserve diagram tab wraparound/Home/End, first selection, panel
  association and no-script sequential content.
- Use the owner-approved palette, hierarchy and home-mark decision once
  resolved; do not silently change copy or destinations.
- Recheck normal, hover, focus, selected/pressed, disabled and error states
  in a browser where those states change.

### Leave as planning/implementation detail unless separately approved

- Directory/file names, one-file-per-type catalogue and
  `src/components/ui/button/` structure.
- Shared helper APIs, props, QRL placement and visual componentization.
- Exact CSS values, breakpoints and animation duration until reconciled
  against the approved reference and owner decision.
- Package/script names and migration order.
- Primary/secondary mappings for controls not covered by an approved spec.
- The B/L mark itself and exact mark markup/component name.

## Verification status

No tests or builds were run, per assignment. Existing relevant browser/unit
suites are present under `playwright/` and `test/components/ui/`, but their
pass/fail status was not established.
