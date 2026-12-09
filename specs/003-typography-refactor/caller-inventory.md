# Caller Migration Inventory: Typography

**Baseline**: `a929afb7c68201adb073abba005be950f885b086`, inspected 2026-12-09.

**Status**: Migration design referenced by the owner-approved specification
and task set; see [approval](spec.md#approval). No code changes are authorised
by approval alone. All **64 source
JSX call sites across 15 files** are accounted for below. Line numbers identify
the baseline, not permanent selectors. A mapped call renders multiple instances;
inspect representative content and every affected route at implementation time.

Each row retains wording, order, links, IDs, ARIA and unrelated classes.
`default` means the component's omitted/default tone; its new effective colour
is `ink`, even where no caller edit is needed. Size/colour classes may be removed
only after checking the merged and computed result. In particular, replacing a
custom size with a variant can restore an old leading utility or introduce a
different one; preserve the effective baseline leading explicitly where needed.

## Homepage: 31 call sites

### `src/components/ui/home-page-header.tsx` (5)

| Baseline line | Context           | Planned action and preservation                                                                                                                                                                                                                                                              |
| ------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8             | Hero eyebrow      | Keep `eyebrow`; replace `text-brand` with `tone="brand"`.                                                                                                                                                                                                                                    |
| 11            | Hero title        | Keep `display`; remove redundant `as="h1"`. Retain `text-5xl sm:text-6xl lg:text-7xl`, spacing and nested accent span; default tone becomes ink. This is deliberate responsive sizing, not redundant component sizing.                                                                       |
| 21            | Intro paragraphs  | Keep `body-large`; remove redundant `as="p"`; preserve keys and content.                                                                                                                                                                                                                     |
| 37            | Proof-point value | Keep `heading-3` and meaningful `as="p"`; replace `text-brand` with brand tone. Do not turn values into headings. If needed for the focused browser assertion, give the existing parent list the stable native-container ID `hero-proof-points`; do not key the test to point wording/order. |
| 40            | Proof-point label | Keep body/default and `mt-1`; remove redundant `as="p"`.                                                                                                                                                                                                                                     |

### `src/components/ui/homepage/sections.tsx` (26)

| Baseline line | Context                        | Planned action and preservation                                                                                                                 |
| ------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 28            | SectionIntro eyebrow           | Replace `tone="emerald"` with `success`; keep eyebrow presentation.                                                                             |
| 32            | SectionIntro heading           | Keep `heading-2`; remove redundant `as="h2"`; retain `mt-5`.                                                                                    |
| 37            | SectionIntro paragraphs        | Keep `body-large`; remove redundant `as="p"`.                                                                                                   |
| 63            | Service title                  | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 66            | Service description            | Keep body/default and spacing; remove redundant `as="p"`.                                                                                       |
| 70            | Initial-consultation note      | Use success tone instead of `text-emerald-300`; keep body, `mt-4` and semibold; remove redundant `as="p"`. Record the intentional shade change. |
| 107           | Process stage number           | Keep eyebrow and `aria-hidden`; replace emerald tone with success and remove redundant `as="span"`.                                             |
| 115           | Process stage title            | Keep `heading-3`, `mt-3`; remove redundant `as="h3"`.                                                                                           |
| 118           | Process stage description      | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 125           | Process closing heading        | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 128           | Process closing text           | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 148           | Working-together reason title  | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 151           | Working-together reason text   | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 167           | Technologies heading           | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 171           | Carousel projected description | Keep body/default and layout classes; remove redundant `as="p"`; preserve slot placement and carousel behaviour.                                |
| 178           | Standards heading              | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 181           | Standards text                 | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 186           | Demonstrations heading         | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 189           | Demonstrations text            | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 192           | Demonstrations evidence label  | Keep `small`, `mt-4`; remove redundant `as="p"`.                                                                                                |
| 200           | Repositories heading           | Keep `heading-3`; remove redundant `as="h3"`.                                                                                                   |
| 203           | Repositories text              | Keep body/default, `mt-4`; remove redundant `as="p"`.                                                                                           |
| 206           | Repositories evidence label    | Keep `small`, `mt-4`; remove redundant `as="p"`.                                                                                                |
| 235           | Phone display                  | Keep body/default, `mt-3`; remove redundant `as="p"`; preserve contact value and link elsewhere.                                                |
| 243           | Email display                  | Keep body/default, `mt-3 break-all`; remove redundant `as="p"`.                                                                                 |
| 248           | Contact location               | Keep body/default, `mt-8`; remove redundant `as="p"`.                                                                                           |

Do not change native anchors/buttons, green borders/backgrounds or
`homepageActionClass`. This plan does not revive feature 001 or authorise
rewriting any currently rendered homepage copy.

## Project lists and cards: 17 call sites

### `src/components/ui/project-display/feature-list.tsx` (3)

| Baseline line | Context                   | Planned action and preservation                                                                               |
| ------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 12            | Selected-projects eyebrow | Keep eyebrow; replace `text-brand` with brand tone.                                                           |
| 15            | Featured section heading  | Keep `heading-2`, default tone and `mt-5`; no JSX change required.                                            |
| 19            | Section description       | Keep small/default and `max-w-md sm:text-right`; no JSX change required. Responsive alignment remains scoped. |

### `src/components/ui/project-display/experience-list.tsx` (1)

| Baseline line | Context                     | Planned action and preservation                                                                                             |
| ------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 14            | Supporting-projects heading | Keep `body-large as="h2"`: its document level and deliberately modest presentation are independent. No JSX change required. |

### `src/components/ui/project-display/feature-card.tsx` (6)

| Baseline line | Context            | Planned action and preservation                                                                                                                                         |
| ------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 35            | Category           | Keep eyebrow, `tracking-wide`; replace `text-brand` with brand tone.                                                                                                    |
| 39            | Index              | Keep eyebrow, tracking and `aria-hidden`; replace `text-brand-muted` with brand-muted tone.                                                                             |
| 48            | Project title      | Keep `heading-3`, `mt-6`; remove redundant `as="h3"`.                                                                                                                   |
| 52            | Description        | Keep body, use soft tone and remove redundant `as="p"` plus equivalent `text-ink-soft`/`text-base`; retain `mt-4 max-w-xl leading-relaxed` so type rhythm is unchanged. |
| 67            | View-project label | Keep body/default and `font-medium`; no parent accent is specified here, so do not add one.                                                                             |
| 71            | Arrow wrapper      | Keep body/default, `aria-hidden`, motion utilities and icon; no semantic conversion or JSX change required.                                                             |

### `src/components/ui/project-display/project-card.tsx` (7)

| Baseline line | Context            | Planned action and preservation                                                                                                                                                                                   |
| ------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 21            | Category           | Keep x-small; use brand tone, removing `text-brand`; retain mono, weight, tracking, uppercase and word spacing. Do not switch to the larger eyebrow size.                                                         |
| 28            | Index              | Keep x-small; use brand-muted tone, removing `text-brand-muted`; retain bespoke label classes.                                                                                                                    |
| 36            | Project title      | Select `body-large as="h3"` for the existing xl size; remove equivalent `text-xl`/`text-ink`; retain font-display, margin, leading-snug, semibold, tracking and text-balance. The h3 override remains meaningful. |
| 43            | Description        | Select small/soft; remove redundant `as="p"`, `text-sm` and `text-ink-soft`; retain `mt-3 leading-relaxed`.                                                                                                       |
| 59            | Evidence item      | Select `small as="span"` with default tone; remove equivalent `text-sm`/`text-ink`; retain `self-center`. Verify effective small line-height against the baseline merge output.                                   |
| 67            | View-project label | Keep body and `font-medium`; explicitly use accent tone to realise the enclosing `text-accent` intent currently masked by the default foreground. Record as an intentional effective-colour correction.           |
| 71            | Arrow wrapper      | Keep body, `aria-hidden`, motion utilities and icon; explicitly use accent tone for the same contextual correction.                                                                                               |

Native evidence separators and chips remain untouched.

## Project details: 10 call sites

### `src/components/ui/project-display/stat-card.tsx` (2)

| Baseline line | Context            | Planned action and preservation                                                                                                                                    |
| ------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 11            | Metric value       | Keep `body-large as="span"` and all non-colour classes; replace `text-brand` with brand tone. Preserve block display, wrapping, leading-snug, weight and tracking. |
| 19            | Metric description | Keep small; replace `text-ink-soft` with soft tone; retain `mt-2`.                                                                                                 |

### `src/components/ui/project-page/header.tsx` (1)

| Baseline line | Context          | Planned action and preservation                                                                                                        |
| ------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 42            | Project category | Existing eyebrow/brand is already standard; no JSX change required. Leave the deliberately custom native title and introduction alone. |

### `src/components/ui/project-page/section.tsx` (3)

| Baseline line | Context                | Planned action and preservation                                                                                                                                                                                                                                                                                       |
| ------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22            | Subsection title       | Use `body-large as="h3"` for xl sizing and default tone instead of explicit `text-xl`/`text-ink`. Retain font-display, semibold and tracking. Preserve the baseline theme-xl leading with `leading-(--text-xl--line-height)` instead of accidentally adopting body-large's `leading-8`; confirm computed equivalence. |
| 40            | Subsection bullet text | Keep `body as="span"`; explicitly set soft tone to match the parent intent currently masked by default colour. Retain list structure and bullet decoration.                                                                                                                                                           |
| 53            | Subsection step text   | Keep `body as="span"`; explicitly set soft tone for the same reason. Preserve step-number semantics, colours and layout.                                                                                                                                                                                              |

Native main-section titles, paragraphs and bullet cards are not conversion
targets.

### `src/components/ui/project-page/technologies.tsx` (1)

| Baseline line | Context            | Planned action and preservation                                                                                                                                                                                   |
| ------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10            | Technology heading | Retain `as="h2"` with body and deliberate `text-lg font-display font-semibold`; no standard variant supplies the lg size. Remove redundant `text-ink` in favour of default tone. Retain actual merged lg leading. |

### `src/components/ui/project-page/reflection.tsx` (2)

| Baseline line | Context          | Planned action and preservation                                                                                                                                                                                                                                                                                  |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8             | Reflection label | Select `x-small as="p"` and brand tone; remove equivalent `text-xs`/`text-brand`. Retain mono, semibold, uppercase and custom tracking; the p override becomes meaningful. Baseline custom xs removes body leading, so compare against theme-xs leading rather than adding leading-7.                            |
| 14            | Reflection text  | Select `heading-3 as="p"` for existing 2xl sizing and default tone; remove equivalent `text-2xl`/`text-ink`. Retain font-display, `mt-4 font-medium tracking-tight` and preserve baseline theme-2xl leading with `leading-(--text-2xl--line-height)`. Do not introduce a heading or heading-3's tighter leading. |

### `src/components/ui/project-page/related-links.tsx` (1)

| Baseline line | Context                  | Planned action and preservation                                                                                                                                                                                      |
| ------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13            | Continue-exploring label | Select `x-small as="p"` and brand tone; remove equivalent `text-xs`/`text-brand`. Preserve mono, semibold, custom tracking and uppercase; retain baseline theme-xs leading. Native related anchors remain unchanged. |

## Shared UI and shell: 6 call sites

### `src/components/ui/section-heading.tsx` (2)

| Baseline line | Context                 | Planned action and preservation                                                                                                                                    |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 14            | Generic section heading | Keep heading-2 and `id`; remove redundant `as="h2"`.                                                                                                               |
| 18            | Optional description    | Keep body/muted and conditional rendering; no JSX change required. Muted now follows ink-muted, so include it in colour review even if currently unused by routes. |

### `src/components/ui/media-player.tsx` (1)

| Baseline line | Context                        | Planned action and preservation                                                                                                                                                                                                  |
| ------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 206           | Caption text inside figcaption | Keep caption's default span; explicitly add muted tone to realise the parent's muted intent. Preserve the outer figcaption, caption ID, video description relationship and all media behaviour. Do not make a nested figcaption. |

### `src/components/layout/site-footer.tsx` (3)

| Baseline line | Context                    | Planned action and preservation                                                                                                                         |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 32            | Author name                | Keep small/default; remove legacy `text-zinc-100` override so the component owns the foreground.                                                        |
| 35            | Professional title and ABN | Keep small/default; remove legacy `text-zinc-100`. Preserve the nested native ABN span and its deliberate `text-zinc-400` treatment, separator and IDs. |
| 61            | Legal/version text         | Keep small/muted and ID; no JSX change required. Verify new effective muted colour on canvas.                                                           |

## Intentional colour-change ledger

These changes are covered by [owner approval](spec.md#approval), not claims
that current rendered colour is already correct. Values below describe source/merge intent; runtime
computed colours and contrast must be captured before and after implementation.

| Change                                                          | Affected inventory entries                                                                                     | Required evidence                                                                                                    |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Default zinc-100 to theme ink                                   | Every omitted/default-tone use without a winning colour override, plus the two footer overrides being removed. | Baseline/final computed foreground on each actual surface; words and non-colour styling unchanged.                   |
| Muted zinc-400 to theme ink-muted                               | SectionHeading description and footer legal.                                                                   | Normal-size text contrast, not a large-heading threshold.                                                            |
| Legacy emerald to success                                       | SectionIntro eyebrow, process number and explicit emerald-300 consultation note.                               | Owner acceptance of semantic shade change; contrast on actual plain and tinted surfaces. No native-control recolour. |
| Previously masked soft parent to explicit ink-soft              | Subsection bullet and step text.                                                                               | Computed foreground equals soft token; list reading order and wrapping preserved.                                    |
| Previously masked muted parent to explicit ink-muted            | Media caption.                                                                                                 | Computed foreground equals muted token; caption/video relationship and normal-size contrast preserved.               |
| Previously masked accent parent to explicit accent              | Supporting-card label and arrow.                                                                               | Owner acceptance of contextual correction; normal, hover and focus card-surface contrast.                            |
| Legacy accent/teal/secondary roles to documented semantic roles | No source callers currently select these tones; component contract still changes.                              | Exhaustive tone tests and stylesheet token probes; no invented caller edits.                                         |
| Brand, brand-muted and soft utility to equivalent tone          | Rows explicitly migrating existing theme utility classes.                                                      | Computed foreground remains equivalent, rather than counting a refactor as a visual change.                          |

## Completeness and acceptance

### Final dispositions, 10 December 2026

All row actions above have been implemented as written, with no additional
callers, aliases or compatibility names. Two no-edit source files
(`experience-list.tsx` and project-page `header.tsx`) retain all planned
semantics; unchanged uses in other files also consume the new shared contract.
The inventory remains 64 sites across 15 files. The helper, theme tokens,
fonts, native controls, copy and destinations remain unchanged.

| Inventory group                               | Final disposition and evidence                                                                                                                                                                                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero (5)                                      | Brand tones, retained responsive display, paragraph proof values, redundant defaults removed; homepage render test, B1/B2 and all-width style comparison.                                                                                                   |
| Homepage sections (26)                        | Success tones, approved consultation-note shade, redundant defaults removed; existing copy/heading/action tests, all-width style/colour comparison.                                                                                                         |
| Feature list (3), experience list (1)         | Brand eyebrow migrated; heading/description and meaningful supporting h2 override retained; actual homepage rendering and keyboard/browser checks.                                                                                                          |
| Featured cards (6), supporting cards (7)      | Standard tones/sizes with exceptional leading/tracking retained; supporting label/arrow accent corrected; every rendered card at three widths and hover/focus contrast.                                                                                     |
| Metrics (2), project header (1)               | Brand/soft tones and meaningful span retained; category needs no edit; desktop metric rendering and all-route font comparison.                                                                                                                              |
| Subsections (3)                               | Equivalent xl heading with theme leading; soft inline bullets/steps explicitly set. Real headings verified on detail routes; bullet/step branches are not populated by current route content and are verified by the focused ProjectSection render fixture. |
| Technologies (1), reflection (2), related (1) | Bespoke lg, theme-xs labels, paragraph reflection with theme-2xl leading retained; all-route font and semantic comparison.                                                                                                                                  |
| SectionHeading (2)                            | Redundant h2 removed, muted optional description retained; focused shared-heading render fixture covers this currently unused route context.                                                                                                                |
| Media (1), footer (3)                         | Muted caption with unchanged figcaption/video relationship; default footer ink and muted legal, nested native ABN untouched; focused render, actual caller token mutation, media tests and contrast.                                                        |

All 39 baseline/final documents have identical text, heading levels/order,
destinations, response status, font family/size/weight/leading/tracking/casing
and text-element bounds (within 1 CSS px). Only the ledger's approved effective
colours changed; in particular theme-brand/soft utility-to-tone migrations
remain visually equivalent. No clipping, overlap or document overflow was
introduced. Full evidence and contrast minima are in the TY-003 work record;
screenshots and machine-readable measurements are retained in the session.

### Implementation baseline refresh, 10 December 2026

HEAD `62c2104ac0f307b3bd17e484d2f85b166c778c4b` retains the source at
the recorded 002 candidate `a929afb7c68201adb073abba005be950f885b086`.
Source-wide import/JSX inspection confirms the same 64 uses in 15 caller files,
without aliases, dynamic component references or caller prop spreads. Every
row above remains applicable. The hero proof list will receive the optional
`hero-proof-points` ID; no other targeting API is needed.

Baseline production rendering was captured for all 13 listed routes at all
three widths (39 documents), including text, headings, destinations, font
properties, ancestor surfaces and full-page screenshots. No document overflow
was detected. Artifacts live in the session's `files/typography-baseline/`.
Baseline source/merge examination confirms the documented size-replacement
leading behaviour: preserve theme-xl leading for subsection headings,
theme-2xl leading for reflections and theme-xs/sm leading for migrated labels
and evidence. No merge-helper change is justified.

Before editing, rerun a source-wide search for opening Typography JSX and its
imports/aliases; inspect any additions rather than enforcing a permanent count
of 64. Search for dynamic/spread usage as well as literal props. The inspected
baseline has no source caller using `header-text`, `teal`, `brand-sec` or
`brand-sec-bright`; two source props use `emerald`.

Test callers are not production migration sites. Update the old zinc assertion
in `test/components/ui/typography.test.tsx` for the new contract, add required
component/type cases, and inspect existing homepage, footer, project-page,
media and theme-foundation tests for expectations actually coupled to changes.
Do not bulk-rewrite fixtures or weaken unrelated content/interaction assertions.

Attach final per-row dispositions and computed-style/colour evidence to the
implementation handoff. A no-edit row is complete only when its new shared
component behaviour has been verified in its context or, for a non-rendered
shared component, through a focused render test.
