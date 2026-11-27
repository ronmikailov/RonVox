# ADR-0014: Build the owner's personal assistant on Hermes Agent, in v2

**Status:** Proposed (deferred to v2)
**Date:** 2026-11-28
**Deciders:** Ron Mikhailov

## Context

Besides the public receptionist, a business owner benefits from a private assistant: a daily summary, draft replies,
reminders, learning their preferences over time. Nous Research's Hermes Agent (MIT, 266k★, active) is built for this:
persistent memory, skills created and improved from experience, scheduled automations, messaging gateways, any model
provider. It runs on a server the owner or Ronvox controls, and needs a model provider, which costs money.

## Decision

Use Hermes Agent, not a custom agent, for the owner-facing assistant. Defer it to v2 (after the first client), because
v1 must run at ₪0 and Hermes needs a server and a paid model. It serves one trusted person, so its live learning loop
is appropriate there (unlike the public receptionist, ADR-0012).

## Options Considered

### Option A: Hermes Agent (chosen, v2)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium (server, gateway setup) |
| Cost | Server + model usage per client |
| Scalability | One instance per owner |
| Team familiarity | Ron has a repository named `checkit-hermes-poc` (not reviewed yet) |

**Pros:** Built-in learning loop; portable skills; scheduled jobs; existing, maintained project.
**Cons:** Running cost; one more system to operate per client.

### Option B: Extend the Cloudflare receptionist into an owner assistant
**Pros:** Same stack, free. **Cons:** No learning loop or memory model; rebuilding what Hermes already has.

### Option C: Off-the-shelf SaaS assistant
**Pros:** No hosting. **Cons:** Less control; weak portfolio value.

## Trade-off Analysis

Hermes already solves memory and self-improvement for a single user; rebuilding it would break "no hand-rolling".
Cost is the reason to wait, not capability.

## Consequences

- Easier later: a premium add-on per client ("your assistant that learns your business").
- Harder: hosting and model costs must be priced into client work.
- Revisit: when the first client is signed; review Ron's proof-of-concept findings first.

## Action Items

1. [ ] Ron shares findings from `checkit-hermes-poc`.
2. [ ] Price a hosted Hermes assistant (server + model) for the client offer.
