# Quickstart: Typography validation

**Status**: Repeatable implementation validation guide. These commands do not
grant implementation or release authority. Local execution was separately
authorised on 10 December 2026; runtime gates, screenshots and contrast evidence
are recorded in [TY-003-coordinator.md](../../.project/work-records/TY-003-coordinator.md).

## 1. Preconditions and baseline

Work from the `business-website` repository root. Read
[spec.md](spec.md), [plan.md](plan.md), [tasks.md](tasks.md) and the
[caller inventory](caller-inventory.md). Use [test-plan.md](test-plan.md) for
the small automated regression set and its durability boundaries.
Obtain the recorded approvals and
explicit implementation authority first. Confirm the applicable theme
candidate, overlapping ownership and existing evidence; do not reuse its
waivers.

```sh
pwd
git status --short
git branch --show-current
git remote -v
git rev-parse HEAD
bun --version
```

Expect the business repository, the agreed candidate/branch, preserved existing
work and Bun **1.4.5**, matching `package.json`. Check `SPECIFY_INIT_DIR` and
`SPECIFY_FEATURE_DIRECTORY` before Spec Kit commands; the ignored selector
should resolve `specs/002-typography-refactor`.

Use existing dependencies. Only for a fresh checkout or a confirmed
missing-dependency failure:

```sh
bun install --frozen-lockfile
```

Before implementation, capture the same checks and representative rendered
styles as after the change. Record missing prerequisites separately from
reproducible baseline failures. Search all source imports/JSX for Typography
and refresh the inventory, including aliases or spreads if introduced.
The inspected baseline is 64 source JSX uses in 15 files, not a permanent
test assertion.

Build/test commands create or replace `dist/`, `server/`, browser reports and
TypeScript incremental output; `bun run ci` removes `dist/` at the end.
Inspect ignored outputs and preserve unrelated work before running them.
Playwright owns port 4177 and requires it to be free; do not stop an unrelated
server. Use a separate approved checkout if outputs or ports cannot be isolated.

## 2. Focused component and caller checks

After implementing the planned tests and migrations:

```sh
bun run test.unit test/components/ui/typography.test.tsx test/components/ui/homepage.test.tsx test/components/layout/site-footer.test.tsx test/components/ui/project-page/project-page.test.tsx test/components/ui/media-player.test.tsx
bun run build.types
```

Expected outcomes:

- All 11 variants produce spec FR-001's default element/size, including omitted
  props; all nine override elements preserve content, presentation and every
  supported attribute without a wrapper.
- All nine tones select the specified theme utility independently of size.
  Custom caption/foot-note sizes coexist with colours. Base, responsive and
  state-specific caller conflicts retain normal scope and unrelated styles.
  Include a compound unique-treatment class override (such as explicit leading,
  tracking and wrapping with an element override); do not remove the escape
  hatch or force exceptional callers into a standard variant.
- Explicit left/centre/right alignment and omission remain distinguishable.
  Tests use independent expectations, not imported production maps.
- The compile-only `test/components/ui/typography.types.tsx` cases are included
  by `build.types`: supported choices compile; removed or invalid choices
  require their own checked `@ts-expect-error`.
- Homepage proof points remain paragraphs; meaningful inline/heading overrides
  remain; media caption and project bullet colours are explicit. Existing copy,
  IDs, links and media output remain intact.

Add focused cases before the corresponding fix; demonstrate failure for newly
fixed behaviour where practical. Existing mappings that already work should
remain passing, not be artificially broken to manufacture a red test.

## 3. Production-browser checks

Use the repository's existing browser installation. If Chromium is confirmed
missing, install only that required browser with `bunx playwright install chromium`.
The default config builds the production app itself, starts the Bun server on
4177, checks `/health` and stops its owned process afterwards. It injects fake
demo settings; never substitute production access values.

```sh
bun run test.e2e playwright/typography.pw.ts playwright/home.pw.ts playwright/projects.pw.ts playwright/media.pw.ts playwright/theme-foundation.pw.ts playwright/theme-layout.pw.ts playwright/theme-reflow.pw.ts
```

`playwright/typography.pw.ts` is a planned new suite; do not mistake its absence
before implementation for a baseline test failure. It must import
`./support/test` so non-analytics checks do not call real Google endpoints.

Check actual rendered component elements first: hero/proof points, small and
body descriptions, supporting/featured cards, metrics, subsection titles,
bullets/steps, reflection labels/text, footer and caption. Use
`getComputedStyle`/Playwright CSS assertions, not only classes.

In an isolated page, change the relevant `--color-*` and `--text-*` properties
to independently chosen test values. Verify corresponding real Typography
text follows those values without caller changes, and size changes do not
alter colour or semantics. Verify hero custom sizes below and above its sm/lg
breakpoints. For component combinations not used by routes, pair exhaustive
component-render tests with native stylesheet probes for the emitted literal
utilities, including all tone tokens, caption/foot-note sizes, alignment,
same-scope overrides and responsive/state scope. Label probes accurately:
they complement rather than replace component and actual-caller evidence.
Use literal classes already emitted by the component/callers, including the
hero/card modifier classes; do not rely on test-only CSS scanning or dynamic
class construction.
Restore mutated tokens/DOM or reload before the next case.

## 4. All affected routes, reflow and contrast

Use the current catalogue and route implementation to confirm this inspected
route matrix:

| Route                                 | Representative migration coverage                                     |
| ------------------------------------- | --------------------------------------------------------------------- |
| `/`                                   | All homepage uses, project cards/list headers, shared footer.         |
| `/projects/autodash`                  | Shared details, metrics at desktop, media and captions.               |
| `/projects/access-control-demo`       | Shared details and unchanged safe demo action path.                   |
| `/projects/azure-iac`                 | Shared details and contextual text.                                   |
| `/projects/azure-access-and-secrets`  | Shared details and contextual text.                                   |
| `/projects/tqe-legacy-integration`    | Shared details and contextual text.                                   |
| `/projects/lease-balance-calculation` | Shared details, long captions and media.                              |
| `/projects/site-rebuild`              | Shared details and contextual text.                                   |
| `/projects/autodash-migration`        | Shared details and contextual text.                                   |
| `/projects/step-up-authentication`    | Shared details and contextual text.                                   |
| `/projects/ransomware-recovery`       | Shared details and contextual text.                                   |
| `/about/approach`                     | Shared detail composition on the approach route.                      |
| `/projects/not-a-project`             | Existing 404 status/content; shared footer still consumes Typography. |

Do not invent `/projects/about-approach` as an approach alias. Preserve its
actual baseline response if inspected; route compatibility is not changed here.

For **every affected rendered route**, check 320, 768 and 1280 CSS-pixel widths.
Wait for fonts and relevant media/layout readiness, scroll through the document,
capture and inspect screenshots, and record no new text clipping, overlap or
horizontal page overflow. Existing intentional image-viewer scrolling is not
a typography regression. Capture text, heading levels/order, destinations and
computed font size, family, weight, leading, tracking, casing and colour for
inventoried contexts; compare with baseline, allowing only specified semantics
and approved colour changes. For an unused shared caller, obtain render
coverage rather than pretending it appears on a route.

Inspect each changed foreground/background combination on actual surfaces,
including radial/gradient or translucent backgrounds and card hover/focus
states. Resolve/composite colours before calculating WCAG relative luminance;
do not treat OKLCH success values as sRGB channels. Record the actual foreground,
effective background, ratio and applicable threshold. Normal text needs
**4.5:1**; large text needs **3:1** only if it actually qualifies (at least
24 CSS px regular or approximately 18.67 CSS px bold). Muted small text and
captions require the normal-text threshold.

Complete the inventory's colour ledger, including success notes, ink/default,
muted captions/legal text, soft bullets and accent supporting-card actions.
A failing required pair blocks acceptance. Escalate a conflict that cannot be
resolved within approved caller styling; do not change tokens or weaken checks.

Recheck keyboard traversal, contact/project/related links, menu and modal focus,
video controls/caption relationships, media viewers and reading order using the
existing suites and manual inspection as appropriate. Do not follow a real demo
redirect; use the existing fake test configuration.

## 5. Final gates and evidence

```sh
bun run ci
git diff --check
git diff --stat
git status --short
```

Expected: formatting, lint, type-check, production build, unit and browser tests
pass; no unintended application/content/theme/dependency/release changes.
Inspect untracked files as well as `git diff`. If a browser check is needed
again after CI, the browser runner rebuilds; do not assume `dist/` survived.

Obtain a separate review of the exact final candidate and resolve relevant
findings before owner acceptance. In the existing TY-003 work record, report:
candidate identity, all 64 baseline caller dispositions plus additions, changed
paths, FR/SC coverage, approved colour changes, baseline/final style comparisons,
screenshots, contrast pairs, command outcomes and review resolutions. Mark
every required check PASS, FAIL or NOT RUN; missing evidence is not a pass.
No commit, push, merge, publication, deployment or infrastructure operation is
part of this guide.
