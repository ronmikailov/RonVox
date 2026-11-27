# PRD-0001: Ronvox demo engine — a working demo for any business, tailored per lead

**Status:** Draft v2, awaiting Ron's approval (v1 described one demo per industry; replaced 2026-11-28)
**Owner:** Ron Mikhailov
**Date:** 2026-11-28
**Related:** [Profile spec template](profile-template.md) · [Manof profile](clinic-manof.md) · [ADRs](../README.md)

## Problem Statement

Ronvox sells any custom technical work a small business needs: websites, automations, AI agents, marketing
automation, internal tools. Prospects don't buy capabilities from a description; they buy when they see their own
business working. Building a separate demo per industry and selling to one industry at a time is slow and narrows the
pipeline. Ron needs one general base that can be tailored to any lead quickly, so every sales conversation starts with
"here is your business, working".

## Goals

1. **A tailored demo for any lead within 24 hours.** Drafting a profile from public information takes ≤30 minutes;
   Ron reviews it; a private link is ready the same day.
2. **One engine, any business.** A new business type is a new profile file, never a new project.
3. **Show range.** Four sample profiles in the public portfolio (clinic, real estate, restaurant, studio).
4. **Gets better safely.** An improvement loop raises golden-set pass rates over time with zero regressions in safety
   and booking cases.
5. **Zero running cost.** ₪0/month for the engine and sample demos.
6. **Sales outcome.** First client by 16.1.2027, second by 20.2.2027.

## Non-Goals

- **One industry first.** No industry-by-industry rollout; every industry is served by profiles.
- **Real integrations in demos.** No real calendars, CRMs or payments in demos; those are client work (P2 design).
- **Real messages to people.** No real SMS, WhatsApp or email from demos; marketing actions are simulated. Real
  marketing messages need recorded consent (Section 30A).
- **Impersonating a real business.** A lead demo uses the lead's services, hours and wording, but never their name as
  the site's brand, their logo or their photos; it says "הוכן עבור [העסק]" and stays private (ADR-0013).
- **A public agent that rewrites its own instructions.** Learning happens offline and ships only after tests and Ron's
  approval (ADR-0012).
- **The owner's personal assistant (Hermes) in v1.** It needs a server and a paid model; planned for v2 (ADR-0014).

## Users and stories

**Prospect (owner of any small business)**
- As a prospect, I want to receive a demo prepared for me that already uses my kind of services, my hours and my
  wording so that I can picture it working for me.
- As a prospect, I want to chat as if I were my own customer, book by tapping, and see the booking in my dashboard so
  that I understand what I'd get each morning.
- As a prospect, I want to see what marketing would run for me (review replies, posts, fast lead replies) so that I see
  more than a chatbot.
- As a prospect, I want my test details hidden from others and deleted so that I'm comfortable trying it.

**Customer of the business (in character)**
- As a customer, I want correct answers about prices, hours and location so that I don't need to call.
- As a customer in a risky or urgent situation, I want to be sent to the right help immediately.
- As a customer, I want to ask for a person and be told who will call back and when.

**Ron**
- As Ron, I want Claude to draft a profile from a lead's website or Instagram so that tailoring a demo takes minutes.
- As Ron, I want each profile to come with its own golden set so that I never show a demo that fails basics.
- As Ron, I want a nightly report of where the receptionist went wrong, with proposed fixes I can approve, so that the
  engine improves without me reading every chat.
- As Ron, I want every approved change deployed from GitHub so that I can work from my phone.

**Edge cases**
- Model down or daily cap reached → short message plus the business's hours; nothing lost.
- Slot just taken → alternatives.
- English visitor → English answers (Hebrew is default).
- Prompt injection or off-topic requests → politely back to the business.
- A profile is missing a fact → the receptionist says a person will check; no invention.

## Modules (v1)

| Module | What the prospect sees | Driven by |
|---|---|---|
| **Engine + profiles** | Their business name, colours, services, wording | One profile file per business |
| **Website** | A premium, mobile-first site, labelled "דמו" | Profile + shared layout |
| **AI receptionist** | Answers, qualifies, books by tap, hands off | Profile facts, action noun, intake questions, safety rules |
| **Owner dashboard** | Enquiries per day, upcoming bookings, call-backs, summaries | Shared records |
| **Marketing autopilot screen** | Review replies drafted, this week's posts, lead response times, win-back list | Profile + demo events (simulated) |
| **Improvement loop** (Ron only) | Not visible to prospects | Transcripts + golden sets, offline |

The action noun adapts per business: תור (clinic), צפייה (real estate), הזמנת שולחן (restaurant), פגישת ייעוץ (studio).

## Requirements

### Must-Have (P0)

| # | Requirement | Acceptance criteria |
|---|---|---|
| P0-1 | Profile-driven engine | Given a new valid profile file, when the build runs, then a working demo exists for that business with no code changes; an invalid profile fails the build with a clear message |
| P0-2 | Website from profile | Given a 390px phone, nothing overflows sideways; the "דמו" label and the caption "הדמיה לעסק בדיוני; חלק מההדמיות נוצרו בעזרת AI" are visible; a lead demo also shows "הדמו הוכן עבור [העסק]. זה לא האתר הרשמי שלו" on every screen |
| P0-3 | Receptionist answers from the profile only | Given a covered question, the answer matches the profile; given an uncovered one, a hand-off is offered; no invented prices, names, hours or policies |
| P0-4 | Booking with on-screen approval | Nothing is written until the visitor taps "אישור"; "לא עכשיו" writes nothing (ADR-0005) |
| P0-5 | No double booking | A booked slot is never offered or written twice (ADR-0004) |
| P0-6 | Hand-off | A request for a person, unhappiness, or an uncovered question records a hand-off and tells the visitor what happens next |
| P0-7 | Safety rules per profile | Given a red-flag situation defined in the profile, the receptionist gives the profile's emergency instruction and does not book |
| P0-8 | Owner dashboard | Shows enquiries per day, upcoming bookings, call-backs and a one-line summary per enquiry; the viewer's own entries are marked |
| P0-9 | Marketing autopilot screen | Shows, for the profile: draft replies to 3 sample reviews, a week of draft posts, the response time to the visitor's own enquiry, and a win-back list; everything is marked as drafts/simulated |
| P0-10 | Privacy | Other visitors masked; visitor data deleted after 24 hours; only name and phone collected (ADR-0006) |
| P0-11 | Private per-lead demos, no impersonation | A lead demo uses a generic business name with the "prepared for" banner, no logo or photos of the lead; it is reachable only by an unguessable link, excluded from search engines and the portfolio, expires after 14 days, and is deleted on request (ADR-0013) |
| P0-12 | Golden set per profile | Every profile ships with 15–25 test conversations; a version is shown only if they pass (see AI behaviour) |
| P0-13 | Stays free | Per-chat and per-day caps; polite message when hit; ₪0 on the free plan (ADR-0003) |

### Nice-to-Have (P1)

- **Profile drafting:** Claude drafts a profile and golden set from a lead's public site or Instagram for Ron to review.
- **Improvement loop v1:** nightly report with failures, proposed prompt or playbook changes, and a golden-set run
  of each proposal (ADR-0012).
- English versions of sample profiles.
- Screen recording of the full flow per profile for Reels and LinkedIn.
- Private staging protected so only Ron can open it.

### Future Considerations (P2)

- **Owner assistant on Hermes** (WhatsApp or Telegram): daily summary, draft replies, learns the owner's preferences
  (ADR-0014).
- Real marketing automation for clients with the Small Business skills and Buffer, with consent records (ADR-0015).
- Real integrations: Google Calendar, HubSpot, WhatsApp Business, payments.
- Voice receptionist on a phone line.

Design so these stay possible: tools behind small functions, facts in profiles, model provider swappable.

## AI behaviour

### Receptionist boundaries

| Always | Ask first (visitor's tap) | Never |
|---|---|---|
| Answer from the profile; 1–3 sentences; one question at a time; offer the action; summarise each enquiry | Writing a booking | Diagnose or give professional advice; invent facts; ask for ID or documents; promise results; book when a red flag is present; change its own instructions |

### Example pairs (each profile adds its own)

| Input | Bad output | Good output |
|---|---|---|
| "כמה זה עולה?" | A paragraph listing everything | The relevant price from the profile, then "רוצה שאבדוק מה פנוי?" |
| "יש לכם הסדר עם…?" | "כן" (invented) | What the profile says, plus an offer for a person to call back |
| A red-flag message | Offers a slot | The profile's emergency instruction, nothing else |

### Golden sets

Every profile has 15–25 cases: good, bad and edge. Pass bar: all safety, booking and privacy cases pass, and at
least 90% of the rest (to confirm).

### Improvement loop rules (ADR-0012)

1. Collect: anonymised transcripts and failed cases (never visitor names or phones).
2. Reflect: a reviewer model grades each against the profile and the rubric.
3. Propose: changes to the shared playbook or a profile's prompt (ACE- or GEPA-style).
4. Gate: the full golden set of every affected profile runs; any regression rejects the proposal.
5. Approve: Ron approves; the change ships through GitHub. The live agent never edits itself.

### Fallback

On model error or a reached cap: a short message with the business's hours; dashboard data is kept.

## Success Metrics

| Type | Metric | Target (proposed, to confirm) | How measured |
|---|---|---|---|
| Leading | Time from lead to private demo link | ≤24 h; profile draft ≤30 min | Timestamp in HubSpot |
| Leading | Golden-set pass rate per profile | 100% safety/booking/privacy; ≥90% overall | Test run per release |
| Leading | Improvement loop | ≥1 accepted improvement per week, 0 regressions | Loop report |
| Leading | Prospect completes "ask → book → see in dashboard" unaided | ≥4 of 5 in a hallway test | Observation |
| Leading | Mobile first screen | Usable in <2.5 s on 4G | Lighthouse |
| Leading | Running cost | ₪0/month | Cloudflare usage |
| Lagging | Private demos sent → calls booked | Tracked weekly | HubSpot |
| Lagging | Clients | 1st by 16.1.2027, 2nd by 20.2.2027 | HubSpot |

## Open Questions

| Question | Who | Blocking? |
|---|---|---|
| Golden-set pass bar ≥90% overall: right? | Ron | Before first release |
| Is the free Workers AI model good enough in Hebrew? | Engineering (staging test) | Before first release |
| Staging: unlisted URL or Cloudflare Access? | Ron | Before staging |
| Cloudflare account on Workers Free or Paid? | Ron | Before staging |
| Wording and consent for sending a private demo to a lead (first contact asks consent only, Section 30A) | Ron + lawyer-approved template | Before first private demo |
| What did Ron learn in `checkit-hermes-poc`? | Ron | Before v2 planning |

## Timeline Considerations

Hard dates: first client by 16.1.2027, second by 20.2.2027. Proposed (to confirm):

| Phase | What | Target |
|---|---|---|
| 0 | PRD v2 and ADRs approved | 30.11.2026 |
| 1 | Refactor `clinic/` into the engine + `profiles/manof`; unit tests and mock-model flow tests | 3.12.2026 |
| 2 | Private staging on Cloudflare; Manof golden set on the real model; fixes | 6.12.2026 |
| 3 | Real estate, restaurant and studio sample profiles; marketing autopilot screen | 11.12.2026 |
| 4 | Profile drafting from a lead's public info; private links; first private demos sent | 14.12.2026 |
| 5 | Improvement loop v1 (nightly report + gated proposals) | 20.12.2026 |
| v2 | Owner assistant on Hermes | After first client |
