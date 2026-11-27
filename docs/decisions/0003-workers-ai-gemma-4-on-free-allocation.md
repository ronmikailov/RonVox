# ADR-0003: Use Workers AI `gemma-4-26b-a4b-it` within the free daily allocation, with caps

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

The receptionist needs a model that speaks Hebrew, supports function calling, and costs nothing for demo traffic.
Workers AI gives 10,000 free Neurons per day (resets 00:00 UTC). On 28.7.2026 some models moved to Workers Paid only;
`@cf/google/gemma-4-26b-a4b-it` stayed on the free plan. Its price is 9,091 Neurons per M input tokens and 27,273 per M
output tokens. Estimated cost is about 50 Neurons per visitor turn (estimate, low confidence until measured).

## Decision

Use `@cf/google/gemma-4-26b-a4b-it` through the Workers AI binding. Cap each chat at 24 visitor messages and the whole
demo at 200 model turns per UTC day; beyond a cap, reply with a fixed polite message without calling the model.

## Options Considered

### Option A: Gemma 4 26B on Workers AI free plan (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low (binding, no key) |
| Cost | ₪0 within 10,000 Neurons/day |
| Scalability | Capped by design |
| Team familiarity | New model |

**Pros:** Free; function calling; multilingual; no API key to protect.
**Cons:** Hebrew quality unproven; a cap means a busy day ends early.

### Option B: Claude API
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | Paid per token |
| Scalability | Good |
| Team familiarity | High |

**Pros:** Best Hebrew and tool use.
**Cons:** Running cost and a secret key in a public demo.

### Option C: Larger Workers AI models
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | Some now require Workers Paid |
| Scalability | Good |
| Team familiarity | New |

**Pros:** Possibly better quality.
**Cons:** Not free since 28.7.2026.

## Trade-off Analysis

Free and keyless beats quality only if Hebrew is good enough. That is the main risk, so the golden set decides: if
Gemma 4 fails it, revisit Option B for the demo with a hard spend cap.

## Consequences

- Easier: no secrets in a public repo; nothing to pay.
- Harder: quality depends on prompt work; caps can block a demo on a busy day.
- Revisit: after the first golden-set run; after measuring real Neurons per turn.

## Action Items

1. [ ] Measure Neurons per turn on staging; adjust the daily cap.
2. [ ] Confirm whether the account is on Workers Free or Paid (Paid bills overage at $0.011 per 1,000 Neurons).
