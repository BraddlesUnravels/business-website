# business-website — Project-level decisions

**Status:** Working decision register, 5 December 2026. Not implementation authorisation.

Governing document: [constitution.md](../../.specify/memory/constitution.md). Separate owner-approved decisions from proposed refinements, deferred items and verification requirements. This register does not supersede approved homepage copy or ratify new proposals.

## Owner clarification: 7 December 2026

The owner reset to the pre-homepage baseline and retired `001-business-homepage`;
its artifacts remain historical and are not active implementation scope. The
owner approved the refined Cobalt Slate Gold mockup as the visual-only reference
without its interactive exhibit, and approved replacing the existing directional
background with its radial background. Existing fonts remain unchanged.
[002-cobalt-slate-theme](../../specs/002-cobalt-slate-theme/spec.md) records
the scope, specification, plan and tasks the owner approved on 7 December 2026;
the owner subsequently authorised local implementation on 7 December 2026,
beginning with Phase 1. Push, merge, publication and release remain
unauthorised.
Earlier 001-specific implementation and design
statements below are retained as historical context, not current authority.

## Existing owner-approved project decisions

| Area                         | Agreed position                                                                                                                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose                      | Independent software engineering services; generate enquiries and paid work, not employment applications.                                                                                                                                                                 |
| Identity                     | Current public identity: Bradley Laskey, Independent Software Engineer; no unsupported staffed-agency representation. The project is `business-website`, not limited permanently to an independent practice.                                                              |
| Business growth              | Owner clarification: build for the possibility of a broader business, without expanding current project or homepage implementation scope. No new capabilities, architecture or rebranding are authorised by this clarification.                                           |
| Audience                     | Businesses, agencies, development teams and individuals; small tasks through complete projects and ongoing support.                                                                                                                                                       |
| Repository                   | Separate `business-website`; original employment portfolio stays unchanged.                                                                                                                                                                                               |
| Domain direction             | `bradleylaskey.com.au`; configuration and deployment remain to be verified.                                                                                                                                                                                               |
| Engagement                   | Free initial phone consultation, no obligation and no advertised duration; paid discovery/design/development separate.                                                                                                                                                    |
| Initial contact              | Direct phone and email; verify public values. No invented mailbox or booking backend.                                                                                                                                                                                     |
| Homepage                     | Historical 001 first-draft copy included eight paid service categories plus advice, six lifecycle stages and fifteen reasons to engage. Feature 001 is retired; its copy is not active theme scope.                                                                       |
| Homepage technology evidence | Historical 001 owner clarification, 6 December 2026: retain the existing carousel as examples of experience, not a restriction on client technology. See [FR-008](../../specs/001-business-homepage/spec.md#functional-requirements); 002 preserves the current carousel. |
| Case studies                 | AutoDash pilot first; owner selects final featured work after individual editorial review.                                                                                                                                                                                |
| Editorial                    | Natural Australian English; first-person singular; commercial and editorial principles guide selection, not compulsory headings or coverage.                                                                                                                              |
| Technology                   | Qwik/Qwik City, TypeScript, Tailwind CSS, Bun; existing Docker, GitHub Actions and Azure/Bicep approach where applicable.                                                                                                                                                 |
| Methodology                  | Constitution owner-ratified 5 December 2026; Spec Kit v1.4.8 Copilot integration verified. Detailed standards and other project refinements retain their separate review status.                                                                                          |

Source: owner decisions recorded in `business-website-review-handoff(1).md`
(historical handoff), the [homepage content](../../specs/001-business-homepage/references/business-homepage-content.md)
and [visual specification](../../specs/001-business-homepage/references/business-project-visual-spec.md),
plus the subsequent owner clarifications on technology evidence and project identity.
The HTML wireframes are illustrative proposals.

## Architectural constraints

The following wording reflects the ratified constitution and approved stack;
it does not authorise speculative architecture or changes beyond an approved
feature.

- Preserve the established Qwik/Qwik City, TypeScript, Tailwind CSS and Bun
  application stack and existing Docker, GitHub Actions and Azure/Bicep
  delivery approach. Material changes to these technology or architectural
  commitments require owner approval. Exact versions, paths and commands
  belong in repository configuration and technical documentation.

- Preserve Qwik's established server-rendering and loading model. Prefer
  framework-native conventions over importing patterns from unrelated stacks.
  Introduce a backend, service or substantial new architecture only for an
  approved need.

## Document responsibilities

| Artifact                                  | Responsibility                                                               |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Constitution                              | Enduring principles, authority, amendment and acceptance rules               |
| Approved project-level decisions          | Commercial offering, identity, site-wide technical and design constraints    |
| Commercial and editorial guidance         | Selling themes, evidence handling and flexible storytelling guidance         |
| Development standards                     | Detailed language, UI, testing, CI and agent conventions                     |
| Approved content sources                  | Exact copy and editorial status, including alternatives and deferred content |
| Feature specification (`spec.md`)         | Intent, requirements, scope, exclusions and acceptance                       |
| Implementation plan (`plan.md`)           | Technical approach, design, Constitution Check and relevant decisions        |
| Tasks (`tasks.md`)                        | Ordered implementation and verification work                                 |
| Repository instructions and configuration | Practical paths, commands, tooling, ownership and operating conventions      |

Maintain one authoritative home for each decision or requirement; reference it
from other artifacts instead of copying it repeatedly. The existing approved
homepage content remains the baseline for its feature. The visual specification
and wireframes are supporting proposals except where they record separately
approved decisions. Neither authorises implementation independently.

## Review findings retained for later specification work

| Topic                      | Status and next decision                                                                                                                                                            |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Commercial message density | Already anticipated by the approved first draft; render all approved points first and propose any consolidation for owner review.                                                   |
| Enquiry journey            | Largely established in the visual spec; define testable site-wide contact/navigation behaviour without forcing a funnel.                                                            |
| Case-study hierarchy       | Proposed primary/supporting relationships and distinct personal demonstrations; defer final selection and ranking to owner.                                                         |
| Historical evidence        | Existing accuracy register remains authoritative working material; confirm conflicting metrics, provenance and disclosure before publication.                                       |
| AI offering                | Approved capability, not historical commercial AI evidence. Keep the distinction.                                                                                                   |
| Content ownership          | Resolve catalog/module overrides and public Markdown duplication through a later implementation decision; do not silently remove inherited content.                                 |
| Information architecture   | Agree site-wide relationship among services, projects, demonstrations, approach and contact; not a commitment to new routes.                                                        |
| Design                     | Reuse existing visual language; establish responsive and information hierarchy rules; wireframes remain proposals.                                                                  |
| Agent governance           | Review detailed standards for consistency with the ratified scope, proportionality, delegation and escalation principles.                                                           |
| Spec Kit                   | v1.4.8 Copilot integration and templates verified; review future upgrades before adopting changed commands or paths.                                                                |
| Deployment isolation       | Previously inspected inherited release configuration pointed at `qwik-website`; verify actual current targets/permissions before authorising release. No misdeployment established. |
| SEO/runtime                | Previously identified canonical, sitemap, robots and origin-allowlist concerns; verify actual behaviour in release-readiness work.                                                  |
| Recruitment remnants       | Audit shared navigation, metadata, footer and public content when site-wide conversion is authorised.                                                                               |
| Release scope              | Decide coherent initial commercial release versus deferring publication until broader editorial work is complete.                                                                   |

No changes to approved copy, featured selection, application, repository
instructions, infrastructure or deployment are made by this register.

## Deferred homepage design idea

On 6 December 2026 the owner suggested exploring a classy homepage broken into
three screens that fit together naturally. Revisit this tomorrow as a design
idea, not an approved change or implementation instruction.

## Constitution ratification record

The owner ratified the revised constitution on 5 December 2026 as its initial
version 1.0.0. The adopted governance distinguishes eight enduring principles
from detailed development standards, applies full SDD artifacts to material
implementation, permits reversible in-scope technical decisions, and retains
explicit authority boundaries for owner-controlled integration, publication,
release, infrastructure and destructive work. Material implementation
requires a separate review pass. The constitution does not independently
authorise a feature or a push.

## Next high-level specifications (proposals, not authorised work)

If separately authorised, define only the project-level decisions needed for
information architecture, site-wide design and UX, content ownership, and
development workflow/agent integration. Reuse the existing homepage visual
specification rather than regenerate it from scratch. Release-readiness
decisions and case-study implementation remain separate workstreams.

## Adoption and implementation boundary

These four documents record the planning baseline; the constitution is
ratified and the other document statuses remain as stated above. The seven
individual development standards are unchanged. The homepage copy, visual
specification and wireframes remain historical feature-level source artifacts.
The former local implementation approval for `001-business-homepage` was
superseded by the owner's retirement decision above. The separate local
implementation authority for `002-cobalt-slate-theme` is recorded above; it
does not authorise push, merge, publication, release or deployment.
