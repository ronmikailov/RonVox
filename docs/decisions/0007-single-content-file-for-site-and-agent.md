# ADR-0007: Keep each business's facts in one content file read by both the site and the agent

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

The fastest way to lose a prospect's trust is a receptionist quoting a price the website doesn't show. Facts are few
(services, prices, team, hours, policies) and change rarely.

## Decision

`src/content.ts` holds the facts. The React site renders from it, and the agent's system prompt is built from it at
request time. The prompt forbids stating facts not in it.

## Options Considered

### Option A: One typed content file (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | None |
| Scalability | Fine for small businesses |
| Team familiarity | Plain TypeScript |

**Pros:** One edit updates both; type-checked; makes new demos fast.
**Cons:** Not editable by non-developers.

### Option B: Retrieval (RAG) over documents
**Pros:** Scales to large knowledge. **Cons:** More moving parts for a page of facts.

### Option C: Facts written separately in the prompt
**Pros:** Simple. **Cons:** Drifts from the site.

## Trade-off Analysis

For a page of facts, one file wins; RAG is for client projects with real document sets.

## Consequences

- Easier: new industry = new content file.
- Harder: owner self-editing (non-goal).
- Revisit: when a client has large documents.

## Action Items

1. [ ] Golden-set cases 2–4 check facts against the file.
