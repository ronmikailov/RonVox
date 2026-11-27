# ADR-0006: Show visitors only their own details, mask everyone else's, delete visitor data after 24 hours

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

The dashboard is public so prospects can see their booking arrive. Prospects may type real names and phone numbers.
A public page must not expose one visitor's details to another.

## Decision

Each browser has a random session id. The dashboard shows full details only for that session's rows and for seeded
fictional rows; other visitors' names become initials and phones show only the last two digits; their summaries are
hidden. All visitor rows are deleted 24 hours after creation by an hourly scheduled cleanup. The chat tells visitors
not to share sensitive details. Only name and phone are collected.

## Options Considered

### Option A: Session-scoped visibility + masking + 24h deletion (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | None |
| Scalability | N/A |
| Team familiarity | Simple code |

**Pros:** Prospect sees the real effect; others' data stays private; little data kept.
**Cons:** Clearing browser storage loses "mine".

### Option B: Password-protected dashboard
**Pros:** Private. **Cons:** Kills the "see it arrive" moment for prospects.

### Option C: Dashboard with only fake data
**Pros:** No privacy risk. **Cons:** Doesn't prove the system works.

## Trade-off Analysis

Option A keeps the demo's proof while limiting exposure and retention.

## Consequences

- Easier: sharing the link freely.
- Harder: support for "where did my booking go" after 24 hours (expected behaviour, stated on the page).
- Revisit: if a client demo needs longer retention or Israeli privacy-law review for real data.

## Action Items

1. [ ] Test masking for a second session and deletion after 24 hours.
