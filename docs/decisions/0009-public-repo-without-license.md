# ADR-0009: Publish the repository publicly, without an open-source license

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

The repository is Ron's portfolio: prospects and technical reviewers should see that he can build these systems. The
template is also his product, which he doesn't want copied wholesale. Part of the code derives from
`cloudflare/agents-starter` (MIT).

## Decision

The repository is public. No license is granted for Ron's code (all rights reserved; viewable as a portfolio). The
starter's MIT notice is kept as `clinic/LICENSE-agents-starter` and credited in the README. Commits use Ron's GitHub
no-reply email. No secrets are ever committed (no keys are needed; GitHub secret scanning and push protection are on).

## Options Considered

### Option A: Public, no license (chosen)
**Pros:** Visible proof of skill; legal reuse not granted.
**Cons:** People can still read and learn from it (accepted: the point is to show).

### Option B: Private
**Pros:** Nobody sees the template. **Cons:** No portfolio value.

### Option C: Public with MIT
**Pros:** Community goodwill. **Cons:** Anyone may resell the template.

## Trade-off Analysis

Portfolio value requires visibility; withholding a license keeps the product Ron's.

## Consequences

- Easier: sharing one link in proposals, Contra and Upwork.
- Harder: every commit is public; review before pushing.
- Revisit: open-source parts later if useful for reputation.

## Action Items

1. [ ] Ron enables Private vulnerability reporting (SECURITY.md points to it).
2. [ ] Ron adds repository topics.
