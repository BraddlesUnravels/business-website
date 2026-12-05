# Feature Specification: Business website homepage

**Feature:** `001-business-homepage`  
**Created:** 5 December 2026  
**Status:** Owner-approved 5 December 2026 for local implementation  
**Target:** `business-website`, route `/`  
**Related:** [Plan](plan.md) · [Tasks](tasks.md) · [Verification](quickstart.md)

## Purpose and authority

Convert the inherited homepage from an employment portfolio into an enquiry-led
website for Bradley Laskey, Independent Software Engineer. Make practical
business value, the service offering, the working relationship and relevant
engineering evidence clear to businesses, agencies, development teams and
individuals. Support small tasks, full projects and ongoing support without
forcing a particular engagement model. The project is `business-website`: the
current independent offering does not restrict its future business model.
This naming and positioning decision introduces no additional homepage scope.

Read the [constitution](../../.specify/memory/constitution.md),
[project decisions](../../docs/governance/project-level-decisions.md),
[commercial guidance](../../docs/governance/commercial-and-editorial-guidance.md)
and [development standards](../../docs/governance/development-standards.md).
The governing constitution was ratified by the owner on 5 December 2026. This
spec preserves earlier approved decisions; new implementation proposals are
not retroactive approvals. The owner approved this package for local
implementation on 5 December 2026, within the scope recorded in the linked
plan. This approval does not authorise publication, push, merge, release,
infrastructure, DNS, permission changes or out-of-scope work.

### Source of truth

| Reference                                                                  | Authority                                                                                                                               |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [Homepage content](references/business-homepage-content.md)                | Exact approved first-draft copy (§1–4, §6, §8); §7 detailed wording provisional; §5 project selection deferred.                         |
| [Visual project specification](references/business-project-visual-spec.md) | Prior approved constraints and proposed layout/interaction contracts; later sections on case studies and release are not current scope. |
| [HTML wireframes](references/business-homepage-wireframes.html)            | Illustrative desktop/tablet/mobile composition, not production code or a brand redesign.                                                |

The three reference files incorporate the owner’s 5 December 2026 clarification: retain the existing technology carousel as evidence of experience, not a limit on available services. H07 is the default placement; its revised wording and layout are proposed for preview. All previously approved copy outside H07 is unchanged. Use this package's `spec.md`, `plan.md`
and `tasks.md` for the current feature; any earlier unbundled handoffs are historical context only. Resolve any conflict with approved copy
or governing decisions before affected implementation.

## User scenarios and testing

### User Story 1 — Understand the offer and enquire (P1)

As a prospective client with a business problem, technical need or idea, I can
understand the services and make direct contact without preparing a specification.

**Independent test:** Load `/` on a phone and desktop, read hero/services, follow
the primary CTA and inspect the telephone and email destinations.

1. Given a first-time visitor, when the homepage loads, then the approved hero
   identifies an independent engineer, explains the offering and provides clear
   project and work actions.
2. Given a visitor with a small task or a full project, when reading services,
   then all eight paid offerings and the free initial advice entry are available
   with full descriptions; free advice is distinct from paid work.
3. Given a visitor unsure where to start, when following a consultation action,
   then contact is available directly with no time limit advertised, booking
   obligation, or invented contact address.

### User Story 2 — Understand the engagement and working relationship (P1)

As a client who may not have a technical background, I can understand how a
project can progress and how Bradley works with clients.

**Independent test:** Inspect the process and reasons sections at narrow and
wide widths, including keyboard and reading order.

1. Given a visitor at any stage, when reading the process, then Discover, Define,
   Prototype, Develop, Deploy and Evolve appear in order without presenting them
   as compulsory stages of every engagement.
2. Given a visitor considering fit, when reading the reasons section, then all
   15 approved reasons and primary introduction are available in the first pass;
   the alternative introduction and editorial notes are not rendered.
3. Given a visitor ready to discuss an idea, when activating the process CTA,
   then the contact section is reachable directly.

### User Story 3 — Assess relevant evidence (P1)

As a business or technical evaluator, I can inspect existing work and optionally
explore engineering evidence without mistaking personal demonstrations for
commercial engagements.

**Independent test:** Compare the selected-work display to the baseline, follow
an existing project route and the technical evidence links, and verify the demo
access boundary with the existing test configuration.

1. Given a visitor selecting View my work, when following the link, then the
   existing selected-projects display is reached with unchanged cards, ordering,
   featured flags, media and routes.
2. Given a technically experienced visitor, when reading technical credibility,
   then the four approved areas are present: technologies, engineering standards,
   live demonstrations and public repositories. The existing technology carousel
   is visible within H07, with context that its technologies are examples of
   prior experience rather than an exhaustive list or fixed project stack.
   Visitors using other technologies can discuss fit during the free initial
   phone consultation.
3. Given a visitor exploring the Access Control Demo, when navigating to the
   existing case-study route, then its existing invitation gate remains intact.
   Public repositories use verified links and are identified as personal proof
   where relevant; no unsupported commercial AI history is implied.

### User Story 4 — Navigate and read the business website homepage (P1)

As a visitor on any supported device or using a keyboard, I can read the page,
move between sections, and use links without layout or interaction barriers.

**Independent test:** Exercise homepage and shared navigation from `/` and an
existing detail route; check mobile menu, reduced motion and reflow.

1. Given a visitor using the shared header, when selecting Services, Work or
   Contact, then the relevant homepage section is reachable from other routes.
2. Given a visitor at 375/390, 768 or 1440 CSS pixels, when reading the page,
   then copy and controls remain available without unintended horizontal scroll,
   overlap or clipping. At 200% zoom essential content and controls remain usable.
3. Given a keyboard user, when moving through links and existing navigation,
   then focus is visible, order is meaningful, and essential content does not
   rely on hover or animation.

### Edge cases

- A visitor can enquire before reading any other section. No mandatory funnel.
- Missing/unconfirmed telephone or email: do not fabricate a link; flag the
  missing value as a blocking contact requirement and complete unaffected work.
- Unconfigured canonical origin or demo environment: retain safe existing
  behaviour, never guess a hostname or expose a secret, and report the limitation.
- Existing legacy `#approach` and project links: assess compatibility; preserve
  meaningful destinations and report any proposed change.
- Long copy: render full approved first draft, review visual repetition and
  propose a separate copy diff; no silent consolidation or truncation.

## Requirements

### Functional requirements

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                              | Source                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| FR-001 | Present H01–H08 in the default order below, using the existing site shell. Layout refinements may not remove or alter approved material.                                                                                                                                                                                                                                                                                                                 | Visual §3–4                              |
| FR-002 | H01: render approved eyebrow, two-line headline (one H1), both paragraphs, two CTAs and three credibility points.                                                                                                                                                                                                                                                                                                                                        | Copy §1                                  |
| FR-003 | H02: render all nine offerings (eight paid plus advice) in approved order with full titles/descriptions.                                                                                                                                                                                                                                                                                                                                                 | Copy §2                                  |
| FR-004 | H03: show approved free initial phone consultation copy and CTA, with no advertised duration, obligation or free implementation promise.                                                                                                                                                                                                                                                                                                                 | Copy §3                                  |
| FR-005 | H04: render six ordered stages, introduction and closing CTA; allow engagement at any stage.                                                                                                                                                                                                                                                                                                                                                             | Copy §4                                  |
| FR-006 | H05: reuse existing selected-work UI and anchor; preserve project data, routes, ordering, media and featured selection. No placeholder.                                                                                                                                                                                                                                                                                                                  | Copy §5                                  |
| FR-007 | H06: render two-paragraph primary intro and all 15 reasons with complete approved text. Keep alternative intro in source only.                                                                                                                                                                                                                                                                                                                           | Copy §6                                  |
| FR-008 | H07: provide four areas and retain the existing TechnologyCarousel once, under Technologies and expertise. Present its existing verified technologies as examples of experience, not an exhaustive capability list or predetermined stack. Direct visitors with other technologies or uncertain requirements to the free initial phone consultation. Verify links and evidence labels; preserve invitation boundary. Flag proposed wording for approval. | Copy §7; owner clarification, 5 Dec 2026 |
| FR-009 | H08: render approved contact copy, Melbourne location and direct phone/email actions backed by confirmed public values. No form, booking service or guessed mailbox.                                                                                                                                                                                                                                                                                     | Copy §8                                  |
| FR-010 | Hero primary, consultation and process actions target contact; hero secondary targets `#selected-projects`. Shared navigation reaches services, selected work and contact from other routes. Preserve existing mobile behaviour.                                                                                                                                                                                                                         | Visual §5                                |
| FR-011 | Use business website homepage title/description; retain safe canonical mechanism, with no invented origin. Audit shared identity, header/footer and recruitment links; limit edits to immediate homepage-facing alignment.                                                                                                                                                                                                                               | Visual §5–6                              |
| FR-012 | Retain approved copy verbatim in the initial preview (whitespace/presentation may vary without changing wording). Do not render internal notes or unapproved alternative copy. Record all proposed content changes separately.                                                                                                                                                                                                                           | Copy status                              |

### Section and interaction map

Owner revision, 6 December 2026: remove the proposed H07 "Discuss your
technology requirements" button. Keep the consultation context and the other
homepage contact actions. Place the carousel pause control above the carousel,
aligned to the end and styled in emerald.

| Section                   | Anchor                                 | Primary interaction                                                                                      |
| ------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| H01 Hero                  | Existing intro anchor where compatible | Discuss your project → `/#contact`; View my work → `/#selected-projects`                                 |
| H02 Services              | `services`                             | Nine readable entries, no inert service buttons                                                          |
| H03 Consultation          | `consultation`                         | Arrange a free consultation → `/#contact`                                                                |
| H04 Concept to Production | `process`                              | Let's discuss your idea → `/#contact`                                                                    |
| H05 Selected projects     | `selected-projects`                    | Existing cards and routes                                                                                |
| H06 Why work with me      | `why-work-with-me`                     | Fifteen readable reasons                                                                                 |
| H07 Technical credibility | `technical-credibility`                | Existing technology carousel, consultation context, demo case study and verified public repository links |
| H08 Contact               | `contact`                              | Confirmed `tel:` and `mailto:` links                                                                     |

### Non-functional requirements and constraints

- **NFR-001:** Reuse Qwik/Qwik City, TypeScript, Tailwind, Bun and existing
  rendering/design system. No new dependency, framework, backend, database,
  analytics integration or infrastructure changes in this feature.
- **NFR-002:** Use semantic headings, lists and links, visible focus, accessible
  control names, appropriate contrast, keyboard operation and reduced-motion
  behaviour. Preserve existing menu and demo interactions.
- **NFR-003:** Responsive content-driven layout; check 375/390, 768 and 1440 CSS
  pixels and 200% zoom. No essential information hidden on smaller screens.
- **NFR-004:** Keep static content server-rendered, with no unnecessary client
  state or hydration work; preserve existing performance and asset conventions.
- **NFR-005:** Typed content and shared contact/link ownership; no independent
  editable copies of the same runtime text or contact values. Documentation
  remains the approved editorial baseline, not a second runtime data source.
- **NFR-006:** Protect existing projects, media, route behaviour, secrets and
  production systems. No original employment repo changes or release operation.
- **NFR-007:** Run relevant unit/render, browser and full repository checks;
  compare baseline, inspect diff and perform a separate review pass. Tests are
  an explicit requirement, not optional. Report blocked or failed checks.

## Success criteria

| ID     | Observable acceptance evidence                                                                                                                                                                                                                                                                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SC-001 | All eight sections appear in order; exact approved wording, 3 hero proof points, 9 service entries, 6 stages, 15 reasons and 4 credibility areas; no internal notes or placeholders.                                                                                                                                                                            |
| SC-002 | All listed CTAs and shared navigation reach their intended destination; verified telephone and email links are usable.                                                                                                                                                                                                                                          |
| SC-003 | Selected-project baseline comparison shows unchanged flags/order/cards/media/routes; existing carousel is rendered once in H07, retains verified entries and identifies experience rather than a capability restriction; consultation context remains and the separate contact actions work; demo gate regression check passes; public evidence links verified. |
| SC-004 | Browser evidence at 375/390, 768, 1440 and 200% zoom shows readable reflow, keyboard operation, visible focus and no unintended overflow; carousel remains readable and accessible with reduced motion and no animation-dependent essential content.                                                                                                            |
| SC-005 | Homepage business website title and description verified; canonical behaviour remains safe; shared recruitment remnants and unresolved site-wide issues reported.                                                                                                                                                                                               |
| SC-006 | Applicable formatting, lint, strict type check, build, unit and browser checks pass; any baseline failures or NOT RUN checks explicitly recorded and unresolved required checks prevent unqualified acceptance.                                                                                                                                                 |
| SC-007 | Separate review confirms scope, copy fidelity, evidence, links and no unauthorised dependency, project-data, analytics, security or deployment changes. Owner receives local preview and review report.                                                                                                                                                         |

Business enquiry generation is the intended outcome; no conversion-rate or
revenue target is claimed or required to accept this local implementation.

## Explicit exclusions

Case-study rewriting, reranking/featured changes, approach detail redesign,
service detail routes, site-wide content cleanup (including public Markdown),
new branding, pricing, contact form or backend, booking system, analytics
changes, canonical/sitemap/robots infrastructure overhaul, DNS, image
publication and deployment. Broader architecture and commercial release
readiness remain separate work. Do not remove original routes or source data.

## Dependencies and open decisions

- Owner approval of this feature package and constitutional ratification are
  recorded. No release or out-of-scope authority is implied.
- Confirm public phone/email before accepting FR-009; repository email was
  observed but telephone was not in inspected configuration. No assumed mailbox.
- Technical credibility wording and final layout remain provisional until
  preview review. Initial selected-project display is intentionally retained.
- Local Spec Kit v1.4.8 Copilot integration and active feature selection are
  verified; preserve the installed setup and existing feature artifacts.
- Navigation proposal: Services, Selected Work and Contact as primary links;
  retain useful About/GitHub access and project routes. Hide employment-only
  résumé/SEEK links from the shared visible homepage-facing navigation/footer
  if present, without deleting assets/routes. This limited alignment is
  included in the owner's approval for local implementation of this package.
