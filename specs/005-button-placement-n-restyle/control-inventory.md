# 005 live control inventory

## Baseline

- Branch: `feat/004-button-centralization-and-restyle`
- Review base: `5d8c703c567252aa50b3cb9aea2149ca43b47e36`; the plan's
  `cb8d6a9` baseline predates the committed feature specification.
- Baseline/unit command: `bun run test.unit`
- Baseline/unit result: PASS, 23 test files and 259 tests passed.
- Baseline/browser command: `bun run test.e2e`
- Baseline/browser result: FAIL, 117 passed and 1 failed. Existing failure:
  `stacked-media-gallery.fixtures.pw.ts` - `should navigate by Tab and Enter with hidden items excluded`
  expected the preview for item 1 to receive focus; it remained inactive.
- Representative baseline screenshots:
  - `test-results/005-baseline/home-desktop.png`
  - `test-results/005-baseline/home-mobile.png`

## Live inventory

| Control type                                      | Source                                                                                                                                                          | Root         | Role                         | State/handler owner         | Destination/action                 | Decision                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------- | --------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| Primary consultation link                         | `src/components/ui/home-page-header.tsx`; `src/components/ui/homepage/sections.tsx`                                                                             | `a`          | Primary                      | Caller/copy                 | `/#contact`                        | Reuse: dedicated `PrimaryActionLink`                                                |
| Primary phone link                                | `src/components/ui/homepage/sections.tsx`                                                                                                                       | `a`          | Primary                      | Caller/copy                 | `tel:`                             | Reuse: dedicated `PrimaryActionLink`                                                |
| Supporting process/evidence/repository/email link | `src/components/ui/homepage/sections.tsx`                                                                                                                       | `a`          | Supporting                   | Caller/copy                 | `/`, project or external URL       | Reuse: dedicated `SupportingActionLink`                                             |
| Supporting project navigation link                | `src/components/ui/project-page/related-links.tsx`                                                                                                              | `a`          | Supporting                   | Project-related data        | Project or selected-work route     | Reuse: dedicated `SupportingActionLink`                                             |
| Supporting back navigation link                   | `src/components/ui/project-page/header.tsx`                                                                                                                     | `a`          | Supporting                   | Project page caller         | `/#selected-projects`              | Owner-requested dedicated `TextButton`                                              |
| Supporting not-found link                         | `src/routes/projects/[slug]/index.tsx`                                                                                                                          | `a`          | Supporting/not-found utility | Route                       | `/#selected-projects`              | Reuse: dedicated `SupportingActionLink`                                             |
| GitHub navigation link                            | `src/components/ui/github-repo-button.tsx`                                                                                                                      | `a`          | Supporting utility           | Caller/site config          | External GitHub URL                | Existing dedicated repo control; restyle locally                                    |
| GitHub project repo link                          | `src/components/ui/github-repo-button.tsx`                                                                                                                      | `a`          | Supporting utility           | Project data                | External GitHub URL                | Existing dedicated repo control; restyle locally                                    |
| Demo submit button                                | `src/routes/projects/[slug]/index.tsx`                                                                                                                          | `button`     | Supporting/submit            | Qwik server action          | Existing protected demo action     | One caller; retained for owner-requested icon support on existing button components |
| Header home link                                  | `src/components/layout/site-header.tsx`                                                                                                                         | Qwik `Link`  | Utility/navigation           | Header                      | `/`                                | One-off: local B/L mark restyle                                                     |
| Mobile menu button                                | `src/components/layout/mobile-nav-menu.tsx`                                                                                                                     | `button`     | Utility/navigation           | Mobile menu signal          | Toggle menu                        | One-off: local restyle                                                              |
| Mobile menu links                                 | `src/components/layout/mobile-nav-menu.tsx`                                                                                                                     | Qwik `Link`  | Navigation utility           | Menu signal/caller          | Existing nav destinations          | One-off: local restyle                                                              |
| Carousel pause button                             | `src/components/ui/technology-carousel.tsx`                                                                                                                     | `button`     | Utility/toggle               | Carousel signal             | Toggle animation                   | One-off: local restyle                                                              |
| Floating view-projects link                       | `src/components/ui/view-projects-button.tsx`                                                                                                                    | `a`          | Utility                      | Viewport signals            | `#selected-projects`               | One-off: local restyle                                                              |
| Floating back-to-top button                       | `src/components/ui/back-to-top-button.tsx`                                                                                                                      | `button`     | Utility                      | Viewport state              | Scroll to top                      | One-off: local restyle                                                              |
| Gallery previous/next and selector controls       | `src/components/ui/stacked-media-gallery/gallery-controls.tsx`                                                                                                  | `button`     | Utility/gallery              | Existing gallery QRL state  | Existing gallery selection         | In-scope one-off family: local restyle                                              |
| Gallery preview controls                          | `src/components/ui/stacked-media-gallery/gallery-stage.tsx`                                                                                                     | `button`     | Utility/gallery              | Existing gallery QRL state  | Existing preview selection         | In-scope one-off: local restyle                                                     |
| Image enlarge/control links and buttons           | `src/components/ui/image-wrapper.tsx`; `src/components/ui/stacked-media-gallery/media-gallery.tsx`; `src/components/ui/stacked-media-gallery/gallery-stage.tsx` | `a`/`button` | Utility/media                | Existing image/dialog state | Existing viewer/full-size fallback | In-scope one-offs: local restyle                                                    |
| Video retry/load controls                         | `src/components/ui/stacked-media-gallery/gallery-video.tsx`                                                                                                     | `button`     | Utility/media                | Existing media state        | Existing load/retry behavior       | In-scope one-offs: local restyle                                                    |
| Footer/social links                               | `src/components/layout/site-footer.tsx`                                                                                                                         | `a`          | Utility/navigation           | Site config                 | External/social destinations       | Ordinary navigation: restyle/local one-off                                          |
| Modal controls                                    | `src/components/ui/app-modal/*.tsx`                                                                                                                             | `button`     | Excluded                     | Existing modal state        | Existing modal actions             | Explicit exclusion: unchanged                                                       |
| Diagram tabs                                      | `src/components/ui/diagram-exhibit/diagram-tabs.tsx`                                                                                                            | `button`     | Excluded                     | Existing diagram state      | Existing tab selection             | Explicit exclusion: unchanged                                                       |

## Recorded verification and outstanding work

- Unit result: PASS, 24 test files and 261 tests.
- Targeted browser result: PASS, 36 tests across `buttons.pw.ts`,
  `projects.pw.ts`, `stacked-media-gallery.pw.ts`, and
  `diagram-exhibit.pw.ts`.
- Representative viewport evidence: the 005 browser test passed at 320, 375,
  768, 1024 and 1440 CSS pixels with no page-level horizontal overflow.
- Interaction evidence: header navigation, supporting link activation,
  mobile menu keyboard/touch behavior, protected demo interception,
  gallery layout/no-script behavior, and diagram tab behavior passed.
- Exclusion evidence: `git diff` contains no changes under
  `src/components/ui/app-modal/` or
  `src/components/ui/diagram-exhibit/diagram-tabs.tsx`.
- Baseline deviation: the full baseline browser run had one gallery-fixture
  focus failure. A later full CI run passed the gallery-fixture test.
- Historical canonical CI: `bun run ci` passed before the subsequent button
  changes and the unrelated contact-email edit; it is not evidence for the
  current candidate.
- An earlier full CI run stopped on two assertions expecting the former email
  address after a separate user change to `src/config/site.ts`. The owner
  subsequently authorised updating those assertions to match the current
  configuration.
- Latest `bun run ci`: PASS after updating the email assertions. Formatting,
  lint, type-check, build, 265 unit tests and 136 browser tests passed. This
  was run on the uncommitted worktree before this documentation update, not
  on a clean integrated commit.
- On the candidate revised after independent review, 87 browser tests passed
  across buttons, projects, gallery, gallery fixtures, diagram, responsive
  layout and homepage. A further gallery-fixture test verified 44-by-44
  navigation and selector targets at both boundaries. The isolated
  unconfigured-demo command passed all three tests, including its
  network-isolation check. Configured redirects were intercepted using the
  test-only destination.
- A later 34-test browser run passed with representative action focus, target
  size and overflow checks on home, project, About and not-found routes at
  320, 375, 768, 1024 and 1440 pixels; hero action contrast and mobile-menu
  keyboard behavior; the production gallery's boundaries, 44-pixel controls,
  live region and video lifecycle; and the native demo form and test-only
  redirect. The isolated unconfigured-demo command again passed all 3 tests.
- The latest 37-test browser run additionally checked text contrast for the
  project back, demo and not-found actions, actual reduced-motion styles, and
  wrapping of a longer hero action label at the five widths above. This is
  representative automated evidence, not an exhaustive visual or contrast
  review of every changed control.
- An additional browser check exercised the header mark, hero links, carousel
  toggle, footer social links, project back and image-viewer buttons, and
  gallery navigation at all five widths. It verified focus outlines, target
  dimensions and horizontal bounds without page-level overflow.
- The latest expanded browser run passed 79 tests across buttons, projects,
  production and fixture galleries, carousel and media. It also checked text
  contrast for the header mark, carousel toggle, footer links and enabled
  gallery navigation. This improves coverage but is not an exhaustive manual
  WCAG review of every control and state.
- Subsequent focused checks passed for mobile-menu and floating controls,
  desktop and project GitHub actions, demo submit, and gallery video Play and
  Retry at the applicable widths; a separate check passed longer labels in
  primary, supporting, text-button and not-found contexts at all five widths.
  The server logged unhandled-rejection warnings during the viewport run; the
  three checks passed, but the warnings were not diagnosed.
- After changing the mobile-menu check to use keyboard navigation, the
  expanded browser suite passed all 81 tests. The earlier run had one
  intermittent focus-check failure; the corrected check also passed three
  consecutive isolated runs.
- Further focused browser checks passed for preview, menu, floating, media
  and action controls at the applicable widths, including 2-pixel focus
  outlines and the additional minimum-width assertions. Gallery screenshots
  exposed clipping of the preview's outset outline; its baseline inset offset
  was restored. A pixel-level browser regression check now confirms visible
  focus at both exposed preview edges across all five widths, and fails with
  the clipped outset offset. The production and fixture gallery suites passed
  40 tests after the fix. The active item still covers the inner portion of
  each preview as before; indicator contrast in every context is not yet
  established.
- T010 state evidence is split across suites: the production gallery browser
  test checks disabled boundaries; the isolated demo browser test checks its
  503 error; and the focused component test checks the demo button's
  pending/disabled rendering. The baseline demo form uses `reloadDocument`;
  Qwik's form implementation does not call `action.submit` in that mode, so
  the action's client-side `isRunning` pending state is not reached through
  that native submission. An attempted browser check holding the native POST
  could not inspect the previous document while navigation was pending.
  Independent review accepted this disposition: native in-flight submission
  has no client-side pending state to observe; the component's pending
  rendering is verified in isolation while native submission is preserved.
- T012's configured redirect is checked in `projects.pw.ts`; the unavailable
  server response and dialog are checked in the separate isolated
  `theme-demo-unconfigured` configuration, rather than in that file, to
  preserve network isolation.
- Current candidate verification remains incomplete: tasks T009 and T016–T017
  require the remaining evidence described in `tasks.md`, including the broad
  visual/accessibility review and integrated handoff. Independent review
  verified the preview-focus fix but left T009 open; it predates the authorised
  email assertion updates and latest CI run.
