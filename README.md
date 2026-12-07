# Bradley Laskey — independent software engineering website

This repository adapts my employment portfolio into a separate business website
for independent software engineering services. It is intended to generate
client enquiries and present relevant previous commercial work and personal
engineering demonstrations. The intended domain is `bradleylaskey.com.au`;
production configuration and isolated deployment have not been verified.
The original employment portfolio remains separate and unchanged.

`business-website` is the long-term project identity. The current offering is
independent software engineering, but the website is not intended to restrict
the business to that operating model as it grows. This does not expand the
current homepage scope or authorise additional features.

The site uses server-rendered Qwik and Qwik City, TypeScript, Tailwind CSS and
Bun. The existing Docker, GitHub Actions and Azure delivery approach is retained
subject to release isolation checks.

## Run it locally

Install Bun 1.4.5, the version pinned in [package.json](package.json), then run
these commands from the repo root.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL Vite prints. The site runs with the checked-in content and assets.
The live demo button may depend on server-side configuration; inspect its
current implementation and environment before changing it.

## Project governance and feature work

| Document                                                                                  | Purpose                                                        |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [Constitution](.specify/memory/constitution.md)                                           | Governing principles and authority; check ratification status. |
| [Commercial and editorial guidance](docs/governance/commercial-and-editorial-guidance.md) | Commercial direction, evidence and editorial practice.         |
| [Development standards](docs/governance/development-standards.md)                         | Engineering standards and development workflow.                |
| [Project-level decisions](docs/governance/project-level-decisions.md)                     | Approved decisions, proposals and deferred work.               |
| [Theme feature](specs/002-cobalt-slate-theme/spec.md)                                     | Approved visual-theme requirements, plan and tasks.            |
| [Agent instructions](AGENTS.md)                                                           | Repository instruction entry point.                            |

The owner retired `001-business-homepage` after resetting to the pre-homepage
baseline; its artifacts remain historical. The owner separately authorised
local theme implementation, beginning with Phase 1; release remains unauthorised.

## Working on the site

| Task                                                  | Guide                                                                                                                                               |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Run a local build or find a route                     | [Development](#run-it-locally)                                                                                                                      |
| Update a project card or case study                   | [Portfolio content skill](.github/skills/portfolio-content/SKILL.md) and [editorial guidance](docs/governance/commercial-and-editorial-guidance.md) |
| Add a screenshot, diagram or video                    | [Project media skill](.github/skills/project-media/SKILL.md)                                                                                        |
| Change typography, navigation or interactions         | [UI and state standard](docs/governance/standards/ui-and-state/STANDARD.md)                                                                         |
| Run tests or troubleshoot a CI check                  | [Testing standard](docs/governance/standards/testing/STANDARD.md) and package scripts                                                               |
| Configure the demo redirect, SEO, server or analytics | [Runtime and analytics skill](.github/skills/runtime-analytics/SKILL.md)                                                                            |
| Run the container or plan a release                   | [Release skill](.github/skills/release/SKILL.md) and [project decisions](docs/governance/project-level-decisions.md)                                |

Inherited implementation guides are not present in this checkout. Inspect the
current source, configuration and workflows before relying on inherited
behaviour; none authorises changes outside approved scope. Do not publish an
image or trigger Azure deployment until the business website's isolation has
been verified and the owner has authorised release.
