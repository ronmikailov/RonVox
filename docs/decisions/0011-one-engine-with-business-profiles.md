# ADR-0011: One demo engine driven by business profiles

**Status:** Proposed
**Date:** 2026-11-28
**Deciders:** Ron Mikhailov
**Supersedes:** ADR-0010

## Context

Ronvox will not sell one industry at a time. Every lead, from any industry, should get a demo of their kind of
business within 24 hours (PRD-0001 v2). A folder per demo (ADR-0010) would mean copying code for every lead and every
fix. The Manof clinic already keeps its facts in one content file (ADR-0007), which shows the boundary between
"engine" and "business".

## Decision

Build one engine (website layout, receptionist, owner dashboard, marketing autopilot screen) and drive it entirely by
profile files. A profile holds identity, facts, action noun, intake questions, availability rules, hand-off promise,
safety rules, marketing sample content and its golden set. Sample profiles are public; lead profiles are private
(ADR-0013). Manof becomes the first profile. The engine serves the profile chosen by the URL (e.g. `/p/<profile>`),
or one Worker per profile if isolation is needed later.

## Options Considered

### Option A: One engine + profiles (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium once (refactor), low per business afterwards |
| Cost | Free; one Worker |
| Scalability | Any number of profiles |
| Team familiarity | Same stack as today |

**Pros:** New business = new file; fixes apply to every demo; golden sets per profile catch regressions everywhere.
**Cons:** The engine must stay generic; industry quirks go into profile fields, not code branches.

### Option B: Folder per demo (ADR-0010)
**Pros:** Total isolation. **Cons:** Copy-paste per lead; fixes drift; slow to tailor.

### Option C: Per-lead fork of the repository
**Pros:** Freedom per lead. **Cons:** Unmaintainable beyond a handful.

## Trade-off Analysis

The 24-hour tailoring goal is only realistic if tailoring is data entry. Option A makes it so.

## Consequences

- Easier: tailoring per lead; adding industries; testing all demos with one command.
- Harder: designing profile fields well; keeping the visual design flexible per profile (colours, mood).
- Revisit: per-profile Workers if a lead demo needs isolation or its own domain.

## Action Items

1. [ ] Refactor `clinic/` into `engine/` + `profiles/manof` (PRD phase 1).
2. [ ] Define the profile schema in code (validated at build) matching `docs/prd/profile-template.md`.
3. [ ] Mark ADR-0010 superseded.
