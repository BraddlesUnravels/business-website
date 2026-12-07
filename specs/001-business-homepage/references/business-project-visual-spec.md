# Bradley Laskey — business website: visual project change specification

**Baseline:** employment portfolio, historical main commit `de6332375a6e8a0196f49a7c157442fe0a660d7a` (handoff-reported, not current fork HEAD). **Target:** independent business website, `bradleylaskey.com.au` (owner-reported). **Status:** homepage editorial first draft approved; implementation and deployment not verified. **Date:** 5 December 2026.

**Revision:** 5 December 2026 — owner clarification: the existing technology carousel must be retained as evidence of prior experience, not a limitation on technologies or enquiries. H07 placement/layout and exact wording remain proposals.

**Owner revision, 6 December 2026:** The proposed H07 technology-requirements
contact button shown below is superseded and must not be rendered. Keep other
contact actions. Place the emerald pause control above the carousel, aligned
to the end.

## 0 · Read this package

| File                                                      | Role                                                                                                                         |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `business-project-visual-spec.md`                         | Consolidated changes, wireframes, interfaces, flows, validation and handoff (this file)                                      |
| `business-homepage-wireframes.html`                       | Standalone visual prototype; desktop/mobile switches; approved copy in context. Layout is illustrative, not production code. |
| `business-homepage-content.md`                            | Authoritative public copy. Exact wording and editorial notes.                                                                |
| Earlier portfolio agent handoff (historical, not bundled) | Original baseline map, factual/confidentiality register and case-study process.                                              |

This specification expands the earlier diagram-first implementation spec. New layout suggestions are proposals, not retroactive approvals. Where an older handoff conflicts with a subsequent owner decision, follow the subsequent decision. Repository instructions govern actual file names and tooling. **No authorisation to edit, push or deploy is conferred by this document.**

Legend: **A** approved content/direction; **P** proposed layout or implementation; **D** deferred; **V** verify against actual repository or owner; **X** excluded.

## 1 · Business and repository boundary

```mermaid
flowchart TD
  E[Existing employer portfolio] -->|Copy history into separate repository| F[Business website repository]
  E --> O[Existing website remains unchanged]
  F --> H[New business website homepage]
  F --> C[Commercial case studies: later editorial phase]
  H --> R[Owner reviews local preview]
  C --> R
  R -->|Separate approval required| D[Isolated deployment to bradleylaskey.com.au]
  O -. never overwrite .- D
```

| Dimension     | Existing / historical                          | Target                                                                                          | Status                 |
| ------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------- |
| Purpose       | Demonstrate suitability for employment         | Generate paid enquiries, repeat work and ongoing support                                        | A                      |
| Identity      | Personal developer portfolio                   | Bradley Laskey · Independent Software Engineer                                                  | A                      |
| Domain        | Original employment domain retained separately | bradleylaskey.com.au                                                                            | A / V DNS + deployment |
| Audience      | Employers                                      | Businesses, agencies, software teams, individuals with ideas                                    | A                      |
| Business form | Individual portfolio                           | Independent practice today, no unsupported staffed-agency claims; future growth is not excluded | A                      |
| Hero          | Business-problem headline                      | Same headline; new service-oriented proposition                                                 | A                      |
| Architecture  | Qwik City / TS / Tailwind / Bun                | Reuse existing architecture and design system                                                   | A / V                  |
| Project cards | Existing catalog and presentation              | Interim reuse; final selection after stories rewritten                                          | D                      |
| Enquiries     | Existing site links                            | Direct phone/email and free introductory advice                                                 | A / V contact values   |
| Hosting       | Existing Azure/shared workflows                | Separate targets and identities as applicable; no production changes yet                        | D / V                  |

```mermaid
flowchart LR
  A[Agency or software team] --> S[Services]
  B[Business with operational problem] --> S
  I[Individual with an idea] --> P[Concept to Production]
  S --> W[Selected work]
  P --> W
  W --> T[Why work with me / technical evidence]
  S --> F[Free initial consultation]
  T --> F
  F --> E[Direct phone or email]
  E --> Q[Discuss fit and next steps]
  Q -->|If agreed| Z[Paid discovery / development / support]
```

No mandatory funnel, booking platform or promise of free design/build. All audiences may contact Bradley immediately.

## 2 · Project change register

| ID   | Area                     | Required change / preserve                                                                                                                                     | Status |
| ---- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| CH01 | Repository isolation     | New repo with separate origin; check actions and targets before enabling deployment                                                                            | A/V    |
| CH02 | Site identity            | Use approved personal title, domain reference and Australian English; no staffed agency language                                                               | A      |
| CH03 | H01 hero                 | Keep headline; replace supporting copy, calls to action and credibility strip                                                                                  | A      |
| CH04 | H02 services             | Eight paid offerings + advice entry; full descriptions                                                                                                         | A      |
| CH05 | H03 consultation         | Free/no obligation; unspecified duration; direct contact                                                                                                       | A      |
| CH06 | H04 process              | Six stages; clear end-to-end capability, optional entry at any stage                                                                                           | A      |
| CH07 | H05 projects             | Reuse existing components, cards, data, routes and anchor; no reranking                                                                                        | D      |
| CH08 | H06 working relationship | Two-paragraph primary intro and all 15 reasons; later consolidation by review                                                                                  | A      |
| CH09 | H07 credibility          | Four areas; move existing technology carousel to H07 (required reuse; placement proposed); non-exclusive experience framing and consultation; copy provisional | A/P    |
| CH10 | H08 contact              | Approved close, phone/email, Melbourne                                                                                                                         | A/V    |
| CH11 | Shared nav               | Minimal anchor adjustments and audit recruitment links; reuse mobile/desktop navigation                                                                        | P/V    |
| CH12 | Footer                   | Retain existing shell; audit identity/contact/recruitment content; broad rewrite later                                                                         | P/D    |
| CH13 | Content model            | Typed homepage source, separate from project catalog                                                                                                           | P      |
| CH14 | SEO                      | Homepage title/description proposed below; preserve canonical mechanism                                                                                        | P/V    |
| CH15 | Case studies             | Commercial framing of 11 entries; separate owner-reviewed editorial process                                                                                    | D      |
| CH16 | Older public Markdown    | Audit stale routes/claims/employment references; do not silently remove or rewrite                                                                             | D      |
| CH17 | Demo/security            | Preserve invitation boundary and media; technical proof labelled personal                                                                                      | A      |
| CH18 | Accessibility            | Responsive and keyboard-accessible static content; no clipping                                                                                                 | P      |
| CH19 | Validation               | Baseline, automated checks, browser preview, diff, report                                                                                                      | P      |
| CH20 | Release                  | No push, DNS, IaC or production deployment without separate approval                                                                                           | X now  |

## 3 · Page hierarchy and full-page wireframes

**Layout proposal, not design approval.** The HTML companion shows the copy within desktop/mobile layouts. Reuse existing spacing, type, colours, assets and UI primitives; do not adopt the wireframe's neutral styling as a new brand.

```text
DESKTOP / WIDE                           MOBILE / NARROW
┌────────────────────────────────────┐   ┌─────────────────┐
│ Existing header / navigation        │   │ Name        [☰] │
├────────────────────────────────────┤   ├─────────────────┤
│ H01 Eyebrow                        │   │ H01 Eyebrow     │
│ I think in business problems.      │   │ Headline        │
│ I build in code.                   │   │ 2 paragraphs    │
│ 2 paragraphs                      │   │ [Discuss]       │
│ [Discuss project] [View work]      │   │ [View work]     │
│ [5+ years] [End-to-end] [Melbourne]│   │ 3 proof points  │
├────────────────────────────────────┤   ├─────────────────┤
│ H02 How I can help                 │   │ H02 Services    │
│ [01 App]   [02 Integration]       │   │ [01 App]        │
│ [03 AI]    [04 Modernisation]     │   │ [02 Integration]│
│ [05 Web]   [06 Cloud]             │   │ ...             │
│ [07 Support] [08 Discovery]       │   │ [08 Discovery]  │
│ [09 Advice / free initial call]    │   │ [09 Advice]     │
├────────────────────────────────────┤   ├─────────────────┤
│ H03 Not sure where to start?       │   │ H03 Callout     │
│ approved paragraphs + [Arrange]    │   │ [Arrange]       │
├────────────────────────────────────┤   ├─────────────────┤
│ H04 Bring me your ideas.           │   │ H04 Process     │
│ intro                              │   │ 01 Discover     │
│ [01] → [02] → [03]                 │   │ ↓               │
│ [04] → [05] → [06]                 │   │ 02 Define ...   │
│ It starts with a conversation     │   │ 06 Evolve       │
│ [Discuss your idea]                │   │ [Discuss idea]  │
├────────────────────────────────────┤   ├─────────────────┤
│ H05 Existing selected projects     │   │ H05 Existing    │
│ [Existing project display]         │   │ project display │
├────────────────────────────────────┤   ├─────────────────┤
│ H06 Why work with me?              │   │ H06 Why work    │
│ 2-paragraph introduction           │   │ with me?        │
│ [01] [02] [03]                     │   │ 01 – 15         │
│ [04] [05] [06]                     │   │ readable list   │
│ [07] [08] [09]                     │   │ or cards        │
│ [10] [11] [12]                     │   │                 │
│ [13] [14] [15]                     │   │                 │
├────────────────────────────────────┤   ├─────────────────┤
│ H07 Engineering in practice        │   │ H07 Technical   │
│ [Technologies + existing carousel] │   │ carousel        │
│ [Standards] [Demo] [Repositories]   │   │ evidence stacked│
├────────────────────────────────────┤   ├─────────────────┤
│ H08 Let's talk about what you need.│   │ H08 Contact     │
│ 3 paragraphs                       │   │ [Call] [Email]  │
│ [Give me a call] [Send me an email]│   │ Melbourne       │
│ Melbourne                          │   ├─────────────────┤
├────────────────────────────────────┤   │ Existing footer │
│ Existing footer                    │   └─────────────────┘
└────────────────────────────────────┘
```

H05 shown as a schematic only: actual project UI remains intact. Desktop process numbering reads left-to-right by row (01–03, then 04–06); do not add a misleading connector between unrelated rows. Mobile sequence is vertical. Layout order is default, not final visual redesign.

## 4 · Component wireframes and contracts

### H01 — Hero

```text
┌───────────────────────────────────────────────────────────┐
│ BRADLEY LASKEY · INDEPENDENT SOFTWARE ENGINEER              │
│                                                           │
│ I think in business problems.                             │
│ I build in code.                                           │
│                                                           │
│ [Approved proposition paragraph: services + AI value]       │
│ [Approved experience paragraph: projects / teams / support]│
│                                                           │
│ [ Discuss your project → ]   [ View my work ]              │
│ ───────────────────────────────────────────────────────── │
│ 5+ years             End-to-end           Melbourne        │
│ Commercial dev       Software delivery    Australian-based │
└───────────────────────────────────────────────────────────┘
```

| Element                           | Behaviour / contract                                    |
| --------------------------------- | ------------------------------------------------------- |
| Eyebrow, headline, two paragraphs | Exact COPY §1; only one H1; semantic text               |
| Discuss your project              | Anchor to contact; primary enquiry action               |
| View my work                      | Existing `/#selected-projects` anchor                   |
| Three proof points                | Exact values and labels; wrap on small screens          |
| Tech carousel                     | Move existing carousel to H07; render once, not in hero |

### H02 — Services (9 typed entries)

```text
SERVICES · How I can help · approved introduction
┌───────────────────────────┬───────────────────────────┐
│ 01 Custom Application     │ 02 Systems Integration    │
│ Development               │                           │
│ [full approved copy]      │ [full approved copy]      │
├───────────────────────────┼───────────────────────────┤
│ 03 AI Integration &       │ 04 Software Modernisation │
│ Automation                │                           │
├───────────────────────────┼───────────────────────────┤
│ 05 Web Development        │ 06 Cloud Infrastructure   │
│                           │ & Deployment              │
├───────────────────────────┼───────────────────────────┤
│ 07 Contract Development   │ 08 Product Discovery &    │
│ & Support                 │ Solution Design           │
├───────────────────────────┴───────────────────────────┤
│ 09 Technical Advice & Consultation                   │
│ [full approved copy + free/no obligation]              │
└───────────────────────────────────────────────────────┘
```

Each entry uses COPY §2, stable ID, heading and full description. Decorative icons optional. No truncated copy, fixed height, inert buttons, service route, pricing or artificial packages. Single-column on narrow widths. The ninth entry can visually span the grid and is a free entry point, distinct from paid discovery. Display labels in diagram are not public numbering requirements.

### H03 — Free initial consultation

```text
┌───────────────────────────────────────────────────────────┐
│ FREE INITIAL CONSULTATION                                 │
│ Not sure where to start?                                   │
│ [three approved paragraphs]                               │
│ [ Arrange a free consultation → ]                         │
└───────────────────────────────────────────────────────────┘
```

```mermaid
flowchart LR
  I[Free initial phone discussion] --> O{Suitable next step?}
  O -->|No obligation| N[No engagement]
  O -->|Agree paid work| P[Discovery / design / development / support]
```

COPY §3 plus §2 advice entry retained; consolidation only after review. No time limit, booking, free prototype promise or fixed engagement terms. CTA to contact or verified phone; default contact anchor.

### H04 — Concept to Production

```mermaid
flowchart LR
  A[01 Discover] --> B[02 Define] --> C[03 Prototype] --> D[04 Develop] --> E[05 Deploy] --> F[06 Evolve]
```

```text
Bring me your ideas. / two approved paragraphs
┌─────────────────┬─────────────────┬─────────────────┐
│ 01 Discover     │ 02 Define       │ 03 Prototype    │
│ Requirements    │ Scope / mapping │ Refine solution │
├─────────────────┼─────────────────┼─────────────────┤
│ 04 Develop      │ 05 Deploy       │ 06 Evolve       │
│ Build/test/docs │ Production      │ Support/change  │
└─────────────────┴─────────────────┴─────────────────┘
It starts with a conversation. / closing paragraph
[ Let's discuss your idea → ]
```

Diagram uses short annotations; render full COPY §4. Ordered list, not interactive wizard. Any-stage entry supported; no mandatory sequencing for contract tasks. On mobile stack 01–06, preserve reading order, connectors decorative.

### H05 — Selected work [DEFERRED]

```mermaid
flowchart LR
  C[Existing catalog + featured flags] --> L[Existing loader]
  L --> P[Existing project display]
  P --> R[Existing project routes]
  P --> H[Homepage #selected-projects]
  F[Future owner-approved selection] -. later phase .-> C
```

No fabricated cards, placeholders, reordering, titles/metrics changes or public coming-soon copy. Actual component may include personal demos today: preserve existing data during this pass and review separation later. Do not introduce a new claim that every existing card represents commercial work.

### H06 — Why work with me?

```text
WORKING TOGETHER · Why work with me?
[Primary two-paragraph approved intro]
┌────────────────────┬────────────────────┬────────────────────┐
│ 01 Direct contact  │ 02 Business context │ 03 Plain English   │
│ 04 Budget          │ 05 Progress         │ 06 Security        │
│ 07 Maintainability │ 08 Flexibility      │ 09 After release   │
│ 10 Honest advice   │ 11 Existing systems │ 12 Simplicity      │
│ 13 Involvement     │ 14 Tool choice       │ 15 Respect ops     │
└────────────────────┴────────────────────┴────────────────────┘
```

All exact titles/descriptions in COPY §6; use 15 stable IDs and static responsive cards/list. Short labels above are schematic. Alternative intro in source only. First pass renders all 15; if repetitive, present a consolidation diff (owner decides). Suggested overlapping clusters for later review only: budget/honesty/simplicity/tool choice; progress/involvement/direct contact; legacy/business continuity; maintenance/support. Do not remove by grouping without approval.

### H07 — Technical credibility

```text
Engineering in practice [provisional heading/copy]
┌────────────────────────────────────────────────────────┐
│ Technologies and expertise                             │
│ Examples of experience, not a fixed project stack      │
│ [ Existing TechnologyCarousel — full available width ] │
│ [ Discuss your technology requirements → Contact ]     │
├──────────────────┬──────────────────┬──────────────────┤
│ Engineering      │ Live             │ Public           │
│ standards        │ demonstrations   │ repositories     │
└──────────────────┴──────────────────┴──────────────────┘
```

```mermaid
flowchart TD
  T[Technical credibility] --> A[Existing carousel: examples of experience]
  A --> F[Free initial consultation: discuss fit]
  T --> B[Engineering examples]
  T --> C[Access Control Demo case study]
  T --> D[Verified public repositories]
  C --> G[Existing invitation gate]
  G --> E[Existing demo]
  D --> I[Access control and Azure IaC source]
```

Four areas approved in principle; COPY §7 proposed wording. Existing carousel reuse is mandatory, once within H07; use its verified catalogue, accessible labels and reduced-motion behaviour. A full-width technology area is proposed to give it room. Other technologies and uncertain requirements are welcome for discussion during the free initial phone consultation; do not suggest unlimited capability or a mandatory stack. Existing gate untouched, personal examples identified. Verify actual hrefs and stack; Azure is evidenced, no AWS/GCP parity, no invented commercial AI history, no security certification. No unverified GitHub stats/proficiency bars/testimonials.

### H08 — Contact and enquiry

```text
┌───────────────────────────────────────────────────────────┐
│ LET'S WORK TOGETHER                                       │
│ Let's talk about what you need.                            │
│ [three approved paragraphs]                               │
│ [ Give me a call ]    [ Send me an email ]                 │
│ Based in Melbourne, Australia                             │
└───────────────────────────────────────────────────────────┘
```

COPY §8 exact. Verify public phone/email; new domain does not prove a new mailbox. Use `tel:` and `mailto:` links and visible/copyable values if suitable. No placeholder link or invented address in production; no form, scheduling or backend.

## 5 · Navigation and interaction contract

```mermaid
flowchart TD
  H[Existing header] --> S[#services]
  H --> W[#selected-projects]
  H --> C[#contact]
  A[H01 Discuss your project] --> C
  B[H01 View my work] --> W
  F[H03 Arrange a free consultation] --> C
  P[H04 Let's discuss your idea] --> C
  C --> T[H08 Give me a call → verified tel]
  C --> M[H08 Send me an email → verified mailto]
  J[H07 evidence links] --> K[Existing project routes / verified repos]
```

| Source                       | Proposed target                                      | Required                                                         |
| ---------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| H01 primary, H03, H04        | `/#contact` or same-page equivalent                  | Existing header offsets; H03 direct verified telephone optional  |
| H01 secondary                | `/#selected-projects`                                | Keep existing anchor                                             |
| Header Services/Work/Contact | `/#services`, `/#selected-projects`, `/#contact`     | Minimal navigation changes, labels proposed; verify shared pages |
| H07 consultation             | `/#contact`                                          | Discuss technology fit during free initial phone consultation    |
| H07 demo                     | `/projects/access-control-demo`                      | Existing route and gate                                          |
| H07 public repos             | Existing `access-control-demo` and `iac` GitHub URLs | Verify in fork                                                   |
| H08 phone/email              | Verified URI from shared contact config              | No guessed details                                               |

Proposed new anchors: `services`, `consultation`, `process`, `why-work-with-me`, `technical-credibility`, `contact`. Reuse compatible existing ones; record actual mapping. Real anchors for navigation; no fake buttons. Existing mobile nav stays. No duplicate header/footer.

## 6 · Architecture and file-level change map

```mermaid
flowchart LR
  C[Authoritative COPY §1–8] --> D[Typed homepage content]
  D --> R[Homepage route]
  P[Existing Project catalog + loader] --> W[Existing H05]
  W --> R
  T[Existing technology source and carousel] --> E[H07]
  E --> R
  L[Shared verified link config] --> R
  R --> S[Qwik SSR]
  S --> B[Responsive semantic page]
```

```text
src/
├─ routes/index.tsx                  EDIT: compose sections + homepage SEO
├─ components/
│  ├─ ui/home-page-header.tsx         REUSE/EDIT: H01
│  ├─ ui/view-projects-button.tsx     REUSE: existing work CTA
│  ├─ ui/project-display/            REUSE: H05 (unchanged data)
│  ├─ ui/...                         ADD/REUSE: H02/03/04/06/07/08
│  └─ layout/                        REUSE: header/footer/mobile/desktop nav
├─ content/
│  ├─ homepage content               ADD/EXTEND: typed data, per conventions
│  ├─ catalog.ts                     READ: existing flags/order/links
│  ├─ projects/*.ts                  READ: evidence only this phase
│  ├─ types.ts / loader.ts            KEEP existing Project model
│  └─ technology source             REUSE existing verified catalogue; verify actual path
├─ lib/site-link-sets.ts             REUSE: public contact and shared navigation
├─ config/site.ts / lib/seo.ts        READ: verified metadata conventions
└─ test locations                   UPDATE relevant assertions per repo docs
public/markdown/                    AUDIT: report stale copy / slugs
src/routes/sitemap.xml/              AUDIT: verify existing generation
```

Path map comes from original handoff, not an inspection of current fork. Don't create files solely to match suggested names. Preserve media, redactions, content catalog ordering assumptions and project loader overrides. No dependency or framework change.

```text
HomepageContent (illustrative TypeScript structure, not a mandated schema)
├─ hero { eyebrow, headline, paragraphs[2], actions[2], proofPoints[3] }
├─ services { eyebrow, heading, intro, items[9] }
│  └─ Service { id, title, description, kind: paid-service | initial-consultation, icon? }
├─ consultation { eyebrow, heading, paragraphs[3], action }
├─ process { eyebrow, heading, paragraphs[2], stages[6], closing, action }
│  └─ Stage { id, number, title, description, icon? }
├─ whyWorkWithMe { eyebrow, heading, paragraphs[2], reasons[15] }
│  └─ Reason { id, title, description, icon? }
├─ technicalCredibility { heading, intro, areas[4] }
└─ contact { eyebrow, heading, paragraphs[3], actions[2], location }

H05 ────────── existing Project catalog/loader (not a HomepageContent field)
Contact URI ── shared verified source (not duplicated in each component)
```

Static SSR; stable keys; semantic sections/headings/list/link elements; no client state for static text. Do not render internal notes or alternative intro. Prefer existing UI primitives rather than excessive component abstractions.

### Responsive and accessibility proposal

| Section | Desktop/wide                                     | Mobile/narrow                                               | Invariant                                                            |
| ------- | ------------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------------------- |
| H01     | Heading + grouped actions, 3 proof points        | Wrapped heading, actions stack if needed, proof points wrap | No clipped text                                                      |
| H02     | 2 columns, advice span                           | 1 column                                                    | All nine descriptions                                                |
| H03     | Full-width callout                               | Full-width block                                            | No duration                                                          |
| H04     | 3×2 ordered grid or suitable wide progression    | Vertical list                                               | 01–06 correct order                                                  |
| H05     | Existing UI                                      | Existing UI                                                 | No ranking/data changes                                              |
| H06     | 2–3 columns as readable                          | 1 column                                                    | All 15 reasons                                                       |
| H07     | Full-width carousel area + three evidence blocks | Stacked blocks with readable carousel                       | Four areas + one existing carousel + consultation and evidence links |
| H08     | Side-by-side contact actions                     | Stack/wrap                                                  | Verified real links                                                  |

Breakpoints are content-driven proposals; use repository tokens. Test 375/390, 768, 1440 and wide if practical; keyboard, 200% zoom/reflow, focus, contrast, no hover-only essential content or horizontal overflow. No fixed text clipping. Decorative icons/connectors hidden from assistive technology.

### SEO and site identity [proposed]

| Field           | Proposed value / constraint                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title           | Bradley Laskey \| Independent Software Engineer, Melbourne                                                                                                                        |
| Description     | Independent software engineering in Melbourne. Custom applications, systems integration, AI and automation, cloud deployment and development support for businesses and agencies. |
| Canonical       | Existing verified `PUBLIC_SITE_URL` mechanism; don't hardcode or deploy                                                                                                           |
| Nav/footer      | Audit recruitment links, old domain and identity; minimal scope only                                                                                                              |
| Structured data | Preserve existing supported data; no fabricated ratings/organisation details                                                                                                      |

## 7 · Later editorial phase — all project entries

```mermaid
flowchart TD
  R[Owner-written raw narratives] --> D[Commercial case-study draft]
  T[Existing TS project module] --> D
  C[CV supplementary evidence] --> D
  D --> Q{Material claim conflict or confidentiality?}
  Q -->|Yes| F[Flag / use neutral draft language]
  Q -->|No| V[Owner review]
  F --> V
  V -->|Approve pilot| N[Remaining stories]
  N --> S[Owner selects featured projects]
  S --> H[Update catalog + homepage cards with approval]
```

| Module                    | Commercial angle (proposed, not final ranking)         | Supporting evidence |
| ------------------------- | ------------------------------------------------------ | ------------------- |
| autodash                  | End-to-end customer portal; continuity                 | raw 01, TS          |
| tqe-legacy-integration    | Connected workflows; less re-entry; visibility         | raw 04, 09, TS      |
| lease-balance-calculation | Modernise legacy financial logic; on-demand balances   | raw 05, TS          |
| site-rebuild              | Performance, website and CRM                           | raw 06, TS          |
| autodash-migration        | Move accounts without blanket password reset           | raw 02, TS          |
| step-up-authentication    | Sensitive actions and usability                        | raw 03, TS          |
| ransomware-recovery       | Production recovery and operational resilience         | raw 07, TS          |
| access-control-demo       | Inspectable personal engineering proof                 | raw 08, TS          |
| azure-iac                 | Repeatable deployment; personal proof                  | TS                  |
| azure-access-and-secrets  | Scoped permissions and secret handling; personal proof | TS                  |
| about-approach            | Client relationship, requirements and adoption         | raw 09, TS          |

```text
Proposed detail page narrative (later; not an approved UI redesign)
┌──────────────────────────────────────────────────────┐
│ [Service-relevant category]  [Outcome-led title]      │
│ Recognisable business problem and constraints        │
│ [Defensible outcome / evidence] [My role]            │
│ Existing redacted media / demo                         │
│ Problem → solution → result                            │
│ Technical decisions, testing, limitations              │
│ Related work / relevant service / optional enquiry     │
└──────────────────────────────────────────────────────┘
```

Accuracy register (refer to parent handoff for full details): 5,000+ eligible accounts vs first-login completion; AutoDash 8 vs 6 months; 34 to 12–13 minutes batch vs ~30 ms individual API; ~$528k identified deficits not recovered revenue (permission); lead capture 25% vs nearly one-third unresolved; CRM 9% vs percentage points; retention nearly one-third reported; 98% specific reporting problems; three Lighthouse scores at 100, not SEO; manual/integration vs automated security tests; shared ransomware recovery and unknown intrusion details; pseudonyms, screenshots and confidentiality. No historical freelance engagements invented. AI is an offered capability, not proven commercial delivery. These issues are not to be corrected by guessing during homepage implementation.

## 8 · Execution, checks and handoff

```mermaid
flowchart TD
  A[Explicit owner authorisation] --> B{Verified separate business-website repository?}
  B -->|No| X[STOP: report; read-only]
  B -->|Yes| C[Inspect instructions, status, baseline]
  C --> D[Typed content + H01–H04]
  D --> E[Reuse H05 + H06–H08]
  E --> F[Links, metadata, responsive checks]
  F --> G[Automated validation + browser preview]
  G --> H{Pass?}
  H -->|Regression| I[Fix within scope] --> F
  H -->|Blocked / baseline failures| J[Report exact evidence]
  H -->|Yes| K[Review diff and screenshots]
  J --> L[Return report / owner review]
  K --> L
  L --> M[STOP: no push or deployment]
```

Preflight: verify origin, branch, current SHA and working-tree state. Read `AGENTS.md`, `.github/copilot-instructions.md`, `.github/skills/portfolio-content/SKILL.md`, applicable standards under `docs/governance/standards/`, and current source/configuration. Confirm Bun pin (`bun@1.4.5`), actual scripts, existing components, routes, contacts, assets, demo gate and baseline failures. Preserve unrelated work; no reset to historical commit. Verify deployment actions cannot target the original site before enabling anything; no infrastructure changes authorised.

| Test gate  | Acceptance evidence                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Copy       | H01 exact, 9 offerings/8 paid, H03 free/no limit, 6 stages, 15 reasons, H07 4 areas + one existing carousel + non-exclusive framing, H08 exact |
| Semantics  | One H1; section headings; semantic links/lists; visible focus; accessible mobile nav                                                           |
| Responsive | Screenshots at 375/390, 768, 1440; no text overflow; working CTA/anchor scroll                                                                 |
| Projects   | H05 unchanged cards/flags/order/media/routes/anchor; demo gate untouched                                                                       |
| Enquiries  | Confirm contact values; actual links work; no placeholder or booking                                                                           |
| Scope      | No new deps, redesign, case-study edits, backend, analytics, IaC or unrelated changes                                                          |
| Metadata   | Title/description, canonical mechanism; report old-domain concerns                                                                             |
| Validation | Actual command outcomes PASS / FAIL / NOT RUN; baseline vs regressions                                                                         |
| Review     | Changed files, component/anchor map, screenshots/local preview, decisions, blockers, remaining work                                            |

Expected commands (verify in actual repo):

```sh
bun run fmt.check
bun run lint
bun run build.types
bun run build
bun run test.unit
bun run test.e2e
```

Use `bun run ci` only if appropriate after checking its behaviour (may remove `dist/`). No weakening assertions to pass. No claim of completion if critical verification blocked.

## 9 · Owner decisions and blockers

| Item                | Current position                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| Homepage copy       | Approved first draft except H07 detailed wording; preserve exact source                                         |
| Visual treatment    | Wireframes are newly consolidated proposals, not pixel-perfect approved designs or screenshots of existing site |
| H02/H03 overlap     | Render both messages first; propose consolidation only after review                                             |
| H06 long section    | All 15 retained; potential later grouping or trimming requires review                                           |
| Projects            | Final selection and individual page rewrites deferred                                                           |
| Repository          | Actual fork/HEAD, live layout, workflows and deployment state not inspected                                     |
| Contact/domain      | Owner reports new domain; verify actual public telephone, email, DNS/config separately                          |
| Metadata/navigation | Proposals; verify against existing route and shared navigation                                                  |
| Implementation      | Not performed by preparation of this package                                                                    |

**Return to owner:** local preview, desktop/mobile screenshots, changed files, copy-count evidence, link map, validation outcomes and proposed changes to the approved first draft. Stop for review.
