# TY-003 — Software Architect assessment (relayed)

**Date:** 2026-12-09

**Source:** Software Architect task `typography-architect`, assessment of
specification draft revision 1 against reported base
`a929afb7c68201adb073abba005be950f885b086`.

The architect could read but reported no file-writing tool. The coordinator
persisted this attributed handoff; the architect did not author this file
directly. Initial verdict: **Revise before owner review**.

## Assessment

- The mapping tables, optional overrides, variant-based sizing and preservation
  of existing variant line-heights are suitable proposals.
- **TY-A01:** Do not call 002 complete: its tasks still record outstanding
  verification. Define 003 as a subsequent owner-approved, bounded exception
  to the typography-preservation boundary, without changing 002's approval
  or waiving its checks. Confirm the applicable candidate and overlapping
  ownership before implementation.
- **TY-A02:** Inventory effective foreground colours, not just explicit
  classes. Project section bullets sit in soft-coloured parents and media
  captions in muted parents, but Typography's own foreground can mask that
  inheritance. Preserve intentional contextual colours with explicit tones
  or justified classes; record intentional changes. Add acceptance examples
  for captions, bullets and paragraph proof points.
- **TY-A03:** Define custom-class precedence for supported conflicting
  utilities at the same breakpoint and state. Preserve other properties and
  normal responsive/state scope. Explicit left alignment must override
  inherited alignment; omitted alignment must not impose left alignment.
  Require independent expectations for custom sizes versus colours, base and
  responsive conflicts, all nine elements and supported attributes.

## Owner decisions recommended

1. Approve bounded semantic and colour exceptions to 002 for 003 only.
2. Default `header-text` to `p`; no current caller was found, and supporting
   copy is not inherently a heading.
3. Adopt semantic tone roles and the proposed coordinated legacy migration,
   checking contrast on actual surfaces. Two `emerald` callers were found;
   removal of unused tone names is still a contract change.

## Verification and handoff

- Architect did not independently verify worktree cleanliness.
- Runtime tests and formatting were not run by the architect.
- No application changes, plan, tasks, commits or branches were created.
- Coordinator is to incorporate the findings, validate the specification
  checklist and submit the draft for owner review. This assessment is not
  owner approval or an implementation-readiness verdict.
