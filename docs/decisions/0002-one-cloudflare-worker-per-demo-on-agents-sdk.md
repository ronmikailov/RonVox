# ADR-0002: Build each demo as one Cloudflare Worker on the Agents SDK

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

Each demo needs a website, a stateful chat per visitor, tool calls (availability, booking, hand-off), shared records
for the owner dashboard, and hosting, all at ₪0. Ron's rule is "no hand-rolling": use an existing framework when one
does the job. Ron already has a Cloudflare account with other Workers.

## Decision

Each demo is a single Cloudflare Worker created from the official `cloudflare/agents-starter`, using the Agents SDK
(`agents`, `@cloudflare/ai-chat`) with the AI SDK for tools and streaming. The React site is served as static assets by
the same Worker. Each visitor gets a `ChatAgent` Durable Object instance.

## Options Considered

### Option A: Cloudflare Worker + Agents SDK (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium |
| Cost | Free plan covers demo traffic |
| Scalability | Per-visitor Durable Objects scale automatically |
| Team familiarity | Ron already runs Workers |

**Pros:** Official SDK handles streaming, chat persistence, tool approval and reconnection; one deploy unit; model,
storage and hosting in one account.
**Cons:** Vendor-specific; the model only runs on Cloudflare, so real-model testing needs a deploy.

### Option B: n8n workflow + chat widget
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low to build, medium to host |
| Cost | Needs a hosted or paid n8n instance |
| Scalability | Fine |
| Team familiarity | Medium |

**Pros:** Visual, fast for automations; good for client work.
**Cons:** Hosting cost; a separate website host; weaker as code portfolio.

### Option C: Next.js on Vercel + an LLM API
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium |
| Cost | Model API is paid per use |
| Scalability | Good |
| Team familiarity | Medium |

**Pros:** Popular stack.
**Cons:** No free model; chat state needs a separate database.

## Trade-off Analysis

Option A is the only one that is free end to end and keeps per-visitor state without an extra database. The cost is
lock-in to Cloudflare, acceptable for demos.

## Consequences

- Easier: new demo = copy the folder, change content and prompt.
- Harder: local development of the AI part needs a Cloudflare login.
- Revisit: for client projects that must run elsewhere, keep tools in plain functions so the agent layer can move.

## Action Items

1. [ ] Keep `clinic/` as the template; add a short "how to clone a demo" section to `docs/`.
