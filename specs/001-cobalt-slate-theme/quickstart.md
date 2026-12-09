# Verification guide: Cobalt Slate Gold

These are future verification steps, not results from specification drafting.
Run only after local implementation has been authorised. Record PASS, FAIL or
NOT RUN with exact commands, baseline versus new failures, and blockers.

## Baseline

1. Confirm repository, branch, HEAD, worktree, effective feature selection,
   implementation authority and both reference hashes in [plan.md](plan.md).
   The owner-selected checkout-local reference ZIP is Git-ignored and is not
   delivered by a normal checkout. Supply a copy to the implementer and
   reviewer; stop visual implementation and acceptance if it cannot be
   retrieved and verified. Confirm full media, Bun 1.4.5, dependencies and
   browser availability.
2. Capture current routes, public text, project selection/order, destinations,
   metadata, media and representative screenshots. Record computed font
   family, weight, size, line-height, tracking and text transform for
   navigation, headings, body text, cards/metrics, captions and controls across
   affected page types. Include `/`, all catalog project paths, `/about/approach`,
   `/projects/about-approach` and an unknown project; record actual route
   status before treating an alias as a contract.
3. Record current menu, fixed project action, carousel reduced-motion, media
   viewer, related-link and demo-gate behaviour without using real demo access.
   Hold an intercepted local test-only demo request and record the button text
   and disabled state while it is pending. Prevent external requests and real
   demo navigation. If the observation cannot be made, mark it NOT RUN and
   block the corresponding acceptance check. Capture the background at page
   top and after scrolling for comparison.
4. Resize in both directions across the current 639/640px navigation boundary
   with the mobile menu open and with focus on its toggle or a menu link.
   Record visibility, `aria-expanded`, active element and available navigation.
5. At 320 CSS pixels with reduced motion, record which carousel labels are
   visually reachable and check their accessible names in the browser
   accessibility tree. Record browser and version. The owner accepted the
   named assistive-technology check as NOT RUN for this feature; do not equate
   tree presence with AT usability. Source inspection suggests possible
   clipping; do not report a failure without browser evidence.

## Quality gates

Use the pinned Bun toolchain. Install only if dependencies are missing; use the
repository's frozen lockfile. Run the following before and after the change,
or document the specific prerequisite or failure preventing a check:

Before running any check, inventory existing `dist/`, `server/`,
`tsconfig.tsbuildinfo`, `playwright-results/`, `playwright-report/` and
`test-results/`,
including ignored files. Build, incremental typecheck and Playwright may
overwrite them; Playwright clears its output directory. Preserve any
pre-existing work by using a safely isolated checkout/output location or an
owner-agreed preservation approach. Do not overwrite or delete unknown files.
Choose a unique, explicitly owned evidence directory outside those output
paths and record it before capturing screenshots; confirm it will not be
cleared by tests. If safe isolation is unavailable, stop the affected check
and report it as NOT RUN. Do not run `bun run ci` unless its deletion of
`dist/` is explicitly safe.

```sh
bun --version
bun run fmt.check
bun run lint
bun run build.types
bun run build
bun run test.unit
bun run test.e2e
```

`bun run test.e2e` starts a built server with test-only demo values; inspect
`playwright.config.ts` before use. `bun run ci` removes `dist/`; preserve
needed screenshots/build evidence and inspect output directories before tests.
The configured suite cannot exercise the absent-configuration path. Implement
the separate config, test and command specified in [plan.md](plan.md). Ensure
all three `ACA_DEMO_ACCESS_LINK`, `ACA_DEMO_DOMAIN` and
`ACA_GENERAL_ACCESS_CODE` settings are effectively absent, including inherited
and file-loaded values; prevent external requests and navigation and fail
closed if isolation cannot be verified. Assert the existing 503 failure and
visible error dialog without logging values or using real credentials. Keep
the existing test-only 302 redirect coverage.
Confirm the default suite does not select the dedicated test, the dedicated
config does select it, and both test and config are covered by lint and
typecheck. The owner waived further isolation-specific testing on 9 December
2026; the existing dedicated test remains available when needed.

The dedicated command requires the installed Playwright Chromium headless
shell and an OS-enforced network isolation tool: `/usr/bin/sandbox-exec` on
macOS, or `bwrap` (bubblewrap) on Linux with permission to create user and
network namespaces. Restricted containers, kernel policy or AppArmor may
prevent the Linux namespaces; treat an unavailable or ineffective isolation
tool as unavailable; never bypass it. When run, the check verifies isolation
before building, blocks redirect responses, and uses an isolated IPC adapter
to call the built Bun handler without a listening socket. That adapter does
not prove the real Bun TCP/HTTP transport. The owner waived the separate
real-transport isolation test; retain the configured fake-302 check and do
not claim the real transport was verified.

## Acceptance

- Smoke-check every existing project route, About, unknown-project response,
  homepage and actual links. Compare content, metadata, order and media against
  the independent baseline; exercise representative media and demo tests.
- Capture comparable reference and app screenshots at the widths in
  [plan.md](plan.md), using current application fonts. Verify mobile navigation
  below 961px and desktop navigation at and above 961px, and existing metrics hidden at
  1023px and visible at 1024px when present. Check keyboard focus, menu
  dismissal, mobile/desktop nav breakpoint, reduced motion,
  carousel labels, focus contrast and horizontal overflow.
- Resize across the proposed 960/961px navigation boundary in both directions
  with the mobile menu open and with focus on its toggle or a menu link.
  Record visibility, `aria-expanded`, active element and available navigation.
  Preserve the accessible baseline where possible; escalate a necessary
  material interaction change for owner approval.
- In a touch-enabled browser context and with keyboard navigation, open the
  mobile menu, activate a link, dismiss it by tapping outside and by Escape,
  and check focus return. Activate a project card and related link, and verify
  the existing floating project and back-to-top actions' visibility, targets
  and activation without obscuring other controls. Mouse clicks alone do not
  establish touch behaviour.
- Check applicable pointer targets against WCAG 2.2 AA SC 2.5.8: at least
  24 by 24 CSS pixels or an applicable exception. Record target dimensions;
  for the spacing exception, check that a 24px-diameter circle centred on the
  undersized target's bounding box does not intersect another target or
  another undersized target's 24px circle. Record any other applicable
  exception and preserve existing usable sizes and spacing.
- At 320 and 375 or 390 CSS pixels, exercise the image viewer
  with a long existing caption. Check wrapping, caption and control reachability,
  touch and keyboard operation of opening, actual-size/fit, close and focus
  restoration, and page overflow. Check retry where applicable and available
  native controls on non-autoplay video; do not add controls to autoplay video.
  At actual size, scroll an oversized image inside its focusable image area
  using touch and keyboard, and distinguish that intentional inner scrolling
  from page-level overflow. At 320×200 CSS pixels with a 34px bottom safe-area
  inset, verify the owner-approved overflow caption is reachable and scrollable
  by keyboard and touch while the image remains usable. Check focus order and
  restoration, including after resizing between overflowing and fitting states.
  If current text styling prevents reflow, report the conflict for owner
  decision rather than silently changing it.
- Test demo activation using touch and keyboard with the isolated test-only
  302 and unconfigured 503 setups above. Repeat the held local request and
  preserve and test any pending/disabled state observed in the baseline. If
  no such state was observed, record that state as not applicable; do not add
  it. A change to native submission or new pending behaviour requires separate
  owner approval. Also use controlled image-load delay and failure to verify
  viewer loading, disabled controls, error and retry without production
  changes. If a required observation cannot be made, record it as blocked and
  do not claim acceptance.
- Repeat the 320px reduced-motion carousel check against the baseline. If
  labels are confirmed inaccessible, an in-scope CSS-only reflow may reveal
  existing items in order; a remedy requiring new controls or material behaviour
  change blocks acceptance pending owner approval. Do not silently add new
  content, a new list component, scrolling interaction or pause control.
  The owner accepted the named assistive-technology check as NOT RUN. Tree
  presence alone is not proof of screen-reader usability, and this feature
  does not establish full WCAG conformance.
- Review the actual document-relative background at the top, middle and end
  of a long page. Verify it covers the intended document extent, is not
  hidden by root paint and remains behind content and controls. Compare
  pointer hover, focus and active states, including no card hover lift or glow.
  Record tested foreground/background contrast pairs and ratios against
  applicable WCAG 2.2 AA thresholds. Document unavoidable differences for
  current content, fonts and the excluded exhibit.
- Perform a separate review, inspect the final diff and report all outcomes.
  The owner accepted that the final header target-size fix did not receive an
  additional independent review; identify the revision actually reviewed.
  Compare the sampled computed text properties and metadata to baseline and
  map each success criterion to recorded evidence. Unmet required checks block
  unqualified acceptance. No release is implied.
