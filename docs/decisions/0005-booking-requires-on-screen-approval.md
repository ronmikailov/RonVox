# ADR-0005: Write a booking only after the visitor taps an on-screen confirmation

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

A language model can misread "maybe Tuesday?" as consent. A wrong booking is the failure an owner fears most, and the
demo's job is to show it can't happen.

## Decision

The `book_appointment` tool is declared with `needsApproval: true`. The chat renders a confirmation card (service, day,
time, therapist, name, phone) with "אישור התור" and "לא עכשיו". The record is written only on approval; a denial writes
nothing.

## Options Considered

### Option A: Tool approval with a card (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low (SDK feature) |
| Cost | None |
| Scalability | N/A |
| Team familiarity | Starter already shows the pattern |

**Pros:** Deterministic consent; visible human-in-the-loop, a selling point.
**Cons:** One extra tap.

### Option B: Text confirmation ("type yes")
**Pros:** No UI work. **Cons:** The model decides what counts as yes.

### Option C: Book immediately, allow cancel
**Pros:** Fastest. **Cons:** Creates wrong bookings by design.

## Trade-off Analysis

One tap buys certainty and a clear story for prospects.

## Consequences

- Easier: explaining safety to owners.
- Harder: every write tool in future demos needs its own card.
- Revisit: none expected.

## Action Items

1. [ ] Golden-set cases 7–9 cover approve and deny.
