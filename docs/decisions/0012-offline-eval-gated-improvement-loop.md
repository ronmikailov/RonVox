# ADR-0012: Improve the receptionist with an offline, test-gated loop; never let the live agent rewrite itself

**Status:** Proposed
**Date:** 2026-11-28
**Deciders:** Ron Mikhailov

## Context

Ron wants agents that get better after every loop, like Nous Research's Hermes Agent, which evaluates what worked after
a task and saves a reusable skill. A public receptionist, however, talks to anyone: if it could rewrite its own
instructions from conversations, any visitor could teach it to lie, offer discounts or leak data. Research offers
safer self-improvement: ACE (ICLR 2026) treats the prompt as an evolving playbook built through generation, reflection
and curation; GEPA (MIT, 7.6k★) optimises prompts against a test set.

## Decision

Run the improvement loop offline, on a schedule, outside the live agent:

1. **Collect** anonymised transcripts and failed golden cases (no names or phones).
2. **Reflect** with a reviewer model against the profile facts and the rubric.
3. **Propose** changes to the shared playbook or a profile prompt (ACE- or GEPA-style; use the existing library rather
   than writing our own optimiser).
4. **Gate** on the full golden set of every affected profile; any regression rejects the proposal.
5. **Approve** by Ron; ship through GitHub (ADR-0008).

The live receptionist reads instructions only from the deployed code.

## Options Considered

### Option A: Offline loop, golden-set gate, human approval (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium |
| Cost | Reviewer model calls; can run on the free allocation at low volume |
| Scalability | Per profile and shared playbook |
| Team familiarity | New |

**Pros:** Improvement with no injection path; every change tested and reviewed.
**Cons:** Slower than live learning; needs Ron's approvals.

### Option B: Live self-modifying agent (Hermes-style memory in the public agent)
**Pros:** Learns instantly. **Cons:** Prompt injection by visitors; unreviewed behaviour changes in front of customers.

### Option C: No loop, manual prompt edits
**Pros:** Simple. **Cons:** Doesn't scale to many profiles; no systematic learning.

## Trade-off Analysis

Customer-facing agents need predictability more than speed of learning. Hermes-style live learning fits an agent that
serves one trusted person (ADR-0014), not the public.

## Consequences

- Easier: steady quality gains with an audit trail of every change.
- Harder: building a reliable reviewer rubric; transcript anonymisation.
- Revisit: choice between ACE and GEPA after a first trial on the Manof golden set.

## Action Items

1. [ ] Store anonymised transcripts for 24 hours only, then keep failed cases as new golden-set candidates.
2. [ ] Trial GEPA and ACE on the Manof golden set; record the result in a follow-up ADR.
