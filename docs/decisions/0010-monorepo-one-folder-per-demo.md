# ADR-0010: Keep all demos in one repository, one folder per business

**Status:** Superseded by [ADR-0011](0011-one-engine-with-business-profiles.md) (2026-11-28)
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

Four or more demos (clinic, real estate, restaurant, studio, plus variants) share the same architecture and will evolve
together. Ron wants one portfolio link.

## Decision

One repository with one top-level folder per demo (`clinic/`, `realestate/`, …). Each folder is a self-contained
Worker with its own `package.json`, `wrangler.jsonc` and Workers Builds connection. Shared docs live in `docs/`. No
shared package until duplication hurts.

## Options Considered

### Option A: Monorepo, self-contained folders (chosen)
**Pros:** One link; easy to compare demos; each deploys independently.
**Cons:** Fixes to the template must be copied to each folder.

### Option B: One repository per demo
**Pros:** Total isolation. **Cons:** Scattered portfolio; more GitHub and Cloudflare setup per demo.

### Option C: Monorepo with a shared package (workspaces)
**Pros:** No duplication. **Cons:** Build tooling complexity now, before it's needed.

## Trade-off Analysis

Copying a small template is cheaper than workspace tooling at four demos.

## Consequences

- Easier: adding a demo is copying a folder.
- Harder: keeping template fixes in sync.
- Revisit: extract a shared package when a fix has to be copied three times.

## Action Items

1. [ ] Document "how to add a demo" in `docs/`.
