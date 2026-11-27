# ADR-0015: Deliver marketing automation with existing skills and connectors; simulate it in demos

**Status:** Proposed
**Date:** 2026-11-28
**Deciders:** Ron Mikhailov

## Context

Marketing automation is a strong offer for small businesses: answering new leads within minutes, asking for and
replying to reviews, posting regularly, winning back quiet customers, a weekly report. Anthropic's Small Business
plugin (installed) already has skills for each (`speed-to-lead`, `review-reputation`, `social-content-engine`,
`reactivate`, `marketing-monday`), and Buffer (connected) schedules posts. Real marketing messages in Israel need prior
consent under Section 30A.

## Decision

- **Demos:** show a "marketing autopilot" screen per profile with simulated outputs (draft review replies, a week of
  draft posts, the visitor's own response time, a win-back list), all marked as drafts.
- **Client work:** deliver with the existing skills and connectors (Small Business plugin, Buffer, HubSpot), not custom
  code. Every send is a draft for the owner to approve at first; consent source, wording and date are recorded in the
  CRM before any marketing message.

## Options Considered

### Option A: Existing skills + connectors; simulated in demos (chosen)
**Pros:** No hand-rolling; fast to deliver; consent handled in the CRM.
**Cons:** Depends on third-party plugins and their changes.

### Option B: Build marketing agents into the engine
**Pros:** One codebase. **Cons:** Rebuilds what exists; slower.

### Option C: Recommend a SaaS (Birdeye, Vendasta-style suites)
**Pros:** Turnkey. **Cons:** Monthly cost for the client; Ronvox adds less value.

## Trade-off Analysis

The skills already cover the workflows; Ronvox's value is configuring them for the business and keeping consent and
approvals right.

## Consequences

- Easier: a marketing bundle can be offered immediately.
- Harder: demos show simulated results; be explicit about it.
- Revisit: if a client needs something the skills can't do.

## Action Items

1. [ ] Engine: marketing autopilot screen fed by profile marketing content (PRD P0-9).
2. [ ] Draft a consent-record field set in HubSpot for client deployments.
