# ADR-0004: Keep each demo's shared records in one `Backoffice` Durable Object with SQLite

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

Bookings, leads and hand-offs must be shared by every visitor's chat (to prevent double booking) and read by the
owner dashboard. Data volume is tiny and is deleted after 24 hours (ADR-0006).

## Decision

One `Backoffice` Agent (Durable Object) per demo, addressed by the name `main`, holds the records in its built-in
SQLite. Chats call it through Durable Object RPC (`availability`, `book`, `saveLead`, `handoff`); the dashboard reads it
through `/api/dashboard`. It schedules its own hourly cleanup.

## Options Considered

### Option A: Durable Object SQLite (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low; deploys with the Worker |
| Cost | Free plan |
| Scalability | One instance; ample for demos |
| Team familiarity | Same SDK as the chat |

**Pros:** Single writer, so no double booking race; no resource to provision; scheduling built in.
**Cons:** One instance is a throughput ceiling (irrelevant at demo scale).

### Option B: D1 database
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium; separate resource and binding |
| Cost | Free tier |
| Scalability | Better for many writers |
| Team familiarity | Medium |

**Pros:** SQL from anywhere; good for client projects.
**Cons:** Extra provisioning; concurrency for slot booking must be handled.

### Option C: HubSpot as the record store
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium |
| Cost | Free CRM |
| Scalability | Fine |
| Team familiarity | New |

**Pros:** Looks like a real client setup.
**Cons:** Mixes fictional demo leads into Ron's real pipeline.

## Trade-off Analysis

At demo scale the single-writer object is simpler and safer than D1. HubSpot integration is a client-project feature
(PRD P2), not a demo store.

## Consequences

- Easier: one deploy, no migrations outside the Worker.
- Harder: data can't be queried from outside without an endpoint.
- Revisit: for client projects, prefer D1 or the client's CRM.

## Action Items

1. [ ] Unit-test `availability`, `book` (incl. double booking), masking and cleanup.
