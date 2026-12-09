# Quickstart: Diagram exhibit validation

**Status**: Approved verification guide. Local implementation was authorised
on 2026-12-10 but is paused at the owner's direction until resumed; the new
test paths do not exist yet. Commits and release remain unauthorised.

## Preconditions and baseline

Read [spec.md](spec.md), [plan.md](plan.md), [tasks.md](tasks.md),
[data-model.md](data-model.md) and [contracts/exhibit.md](contracts/exhibit.md).
Confirm owner approval and separate implementation authority; check overlapping
001/002 work and preserve the draft constitution and other concurrent changes.

```sh
pwd
git status --short --branch
git rev-parse HEAD
git remote -v
bun --version
```

Expect the `business-website` checkout and Bun **1.4.5**. Check
`SPECIFY_INIT_DIR`, `SPECIFY_FEATURE_DIRECTORY` and `.specify/feature.json`
before relying on feature selection. Obtain both source files named in
[spec.md](spec.md); run `shasum -a 256` on each and compare to its recorded
hash. Ensure implementer and reviewer both have matching copies; stop visual
acceptance if unavailable.

Run the existing relevant baseline before changing source:

```sh
bun run test.unit test/components/ui/homepage.test.tsx
bun run build.types
bun run test.e2e playwright/home.pw.ts playwright/projects.pw.ts
```

Capture existing homepage content/order, actions and destinations, and a
desktop/mobile screenshot. Record PASS/FAIL/NOT RUN and whether failures
predate the candidate. Do not include planned new test files in the baseline.

Existing Playwright configuration builds the production application, owns
port 4177, writes `dist/`, `server/`, `playwright-results/` and reports, and
uses test-only demo settings. Inspect port and output ownership before running;
do not terminate another user's server or overwrite their evidence. Type
checking may write incremental output. Use an isolated checkout if needed.
Only install dependencies after a confirmed missing-dependency failure:
`bun install --frozen-lockfile`. If Chromium is missing, install only the
required browser with `bunx playwright install chromium`.

## Focused automated checks

After implementation, run:

```sh
bun run test.unit test/components/ui/diagram-exhibit.test.tsx test/components/ui/homepage.test.tsx
bun run build.types
bun run test.e2e playwright/diagram-exhibit.pw.ts playwright/home.pw.ts playwright/projects.pw.ts
```

Use a small set of behaviour-focused tests with independently chosen fixture
values. Cover the independently authored diagram set, ordered shapes and
connections, zero and omitted opacity, embedded/stop/layer alpha, fill versus text,
reference elbow endpoints, invalid inputs and diagnostic errors, optional
links, empty/single/many data and long labels. Browser evidence must cover
the built server's initial response, scripting disabled, delayed enhancement
with focus already inside a panel, tab arrow/Home/End behaviour, selected
panel associations and touch/pointer. For simultaneous instances, render two
actual enhanced exhibits in one
Qwik `createDOM` test, operate each using `userEvent` and assert distinct
selection and ID references; browser checks cover the real homepage instance.
If the test platform cannot activate the real component, report a blocker
and seek an isolated fixture; do not substitute a stand-in. Confirm deliberately
invalid definitions report explicit errors through validation and Qwik
server-render tests instead of showing misleading artwork; verify valid
definitions in the built runtime.

## Visual, accessibility and navigation evidence

- Compare the three actual diagrams against the original SVGs and the final
  HTML CSS cascade, not the brief's earlier colour summary. Check canvas,
  exact element positions and paint order, typography, dashed boundaries,
  line/arrow geometry and colours, annotations and independently composited
  opacity. Capture representative screenshots and document differences;
  require owner agreement for deviations.
- At 320, 375 or 390, 768 and 1280 CSS pixels check every note and available
  link, tab operation, no page-level horizontal overflow, visible focus,
  target size/spacing, relevant contrast and reduced motion. At the two
  narrow widths evaluate proportional artwork and accessible native-size
  inspection with pointer, touch and keyboard. Record actual label legibility.
  If the approach is too complicated or fails usability, pause and seek the
  owner's decision before adopting specific mobile views.
- With JavaScript disabled, all examples, accessible descriptions, notes and
  available links remain in order without inert tabs. Check delayed/failed
  enhancement separately so an in-progress visitor does not lose focus.
- Record a named assistive-technology/browser combination and check diagram
  name/description, tab selection, panel association and non-duplicated
  decorative content. A missing required assistive-technology check is
  **NOT RUN**, not a pass.
- Follow each displayed link to its intended actual case-study page. Compare
  existing homepage wording, section order and actions with the baseline.
  Owner review of proposed claims and disclosure is required before publication.

## Final gates

Run the repository's canonical full check on the reviewed candidate:

```sh
bun run ci
```

`ci` removes `dist/` at the end; it and its Playwright build replace outputs.
Inspect and preserve shared or ignored outputs first. Record command outcomes,
screenshots, source hashes, actual assistive technology, deviations, baseline
failures, review revision and any blocked checks. No failed or missing required
check is an unqualified pass. Do not push, merge, publish or release without
separate authority.
