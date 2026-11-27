# PRD-0001: Ronvox demo template — website + AI receptionist + owner dashboard

**Status:** Draft, awaiting Ron's approval
**Owner:** Ron Mikhailov
**Date:** 2026-11-27
**Instances:** [Manof clinic](clinic-manof.md) (first); real estate, restaurant, studio (next)

## Problem Statement

Ronvox sells custom technical work (websites, automations, AI agents, internal tools) to small businesses in Israel
and abroad, but has no live proof that a prospect can try. Owners of small businesses don't buy "an AI agent" from a
description; they need to see their own kind of business answering a customer, booking a slot and reporting to the
owner. Without working demos, outreach depends on screenshots and promises, and the first-client target
(16.1.2027) is at risk.

## Goals

1. **Proof a prospect can touch.** A prospect can open a demo on their phone, ask a question in Hebrew, book a slot
   and see that booking in the owner dashboard, without help, in under 2 minutes.
2. **One template, many businesses.** A new business demo (new industry or variant) can be produced from the template
   by changing content and prompts, not architecture.
3. **Portfolio quality.** Each demo, and the public repository, reads as finished work to a technical reviewer and to a
   business owner.
4. **Zero running cost.** Demos run inside free tiers (target ₪0/month).
5. **Sales outcome.** Demos are used in outreach that leads to the first client by 16.1.2027 and the second by
   20.2.2027.

## Non-Goals

- **Real customers or real data.** Every business is fictional and labelled "דמו"; no integration with a real
  clinic's systems. Real integrations are client work, quoted separately.
- **Production SLAs.** No uptime guarantees, monitoring rotations or scaling beyond demo traffic.
- **Real notifications.** No real SMS, WhatsApp or email to visitors; reminders are simulated. Messaging has legal
  consent rules (Section 30A) and costs.
- **Payments.** No deposits or checkout in demos.
- **A CMS or self-serve builder.** Content changes are made in code by Ronvox; owners do not edit demos.

## User Stories

**Prospect (small-business owner trying the demo)**
- As a prospect, I want to see a site that looks like a real business in my industry so that I can imagine it as mine.
- As a prospect, I want to chat with the receptionist in Hebrew and get short, correct answers so that I trust it with
  my customers.
- As a prospect, I want to book a slot by tapping, then confirm on screen, so that I see it can't book by mistake.
- As a prospect, I want to open the owner view and find my own booking so that I understand what I would get each
  morning.
- As a prospect, I want my test details hidden from other visitors and deleted later so that I'm comfortable trying it.

**Visitor in character (the fictional business's customer)**
- As a customer, I want to ask about prices, hours and location and get the business's real facts so that I don't call.
- As a customer with an urgent or risky situation, I want to be told to get the right help immediately instead of
  being booked.
- As a customer, I want to ask for a person and be told someone will call back.

**Ron (builder and seller)**
- As Ron, I want to create a new industry demo by editing one content file and the agent prompt so that each new demo
  takes hours, not days.
- As Ron, I want every change deployed automatically from GitHub so that I can update demos from anywhere.
- As Ron, I want a test set that every version must pass before I show it so that a bad answer never reaches a prospect.

**Edge cases**
- The model is down or the daily budget is used: the visitor gets a clear message, not a broken chat.
- The requested slot was just taken: the receptionist offers other slots.
- The visitor writes English: the receptionist answers in English.
- The visitor tries to make the receptionist say something off-topic or false: it declines and returns to the business.

## Requirements

### Must-Have (P0)

| # | Requirement | Acceptance criteria |
|---|---|---|
| P0-1 | Hebrew RTL website for the fictional business, mobile-first, labelled "דמו" with the standard caption | Given a 390px phone, when the page loads, then nothing overflows sideways, the demo label is visible on the first screen, and the caption "הדמיה לעסק בדיוני; חלק מההדמיות נוצרו בעזרת AI" appears |
| P0-2 | Live AI receptionist in the first screen | Given the site is open, when the visitor sends a message, then a reply starts streaming; replies are 1–3 sentences and in the visitor's language |
| P0-3 | Answers only from the business's facts | Given any question covered by the content file, the answer matches it; given a question not covered, the receptionist says a person will check and offers a call-back. No invented prices, names, hours or policies |
| P0-4 | Booking with on-screen approval | Given the visitor wants an appointment, when they pick a slot and give name and phone, then a confirmation card appears and nothing is written until they tap "אישור"; tapping "לא עכשיו" writes nothing |
| P0-5 | No double booking | Given a slot is booked, when anyone requests it, then it is not offered and a direct booking attempt is refused with alternatives |
| P0-6 | Hand-off to a person | Given the visitor asks for a person, is unhappy, or asks something outside the facts, then a hand-off is recorded and the visitor is told who will call back and when |
| P0-7 | Safety boundary (per industry) | Given a red-flag situation defined in the instance spec, then the receptionist gives the emergency instruction and does not book |
| P0-8 | Owner dashboard | Given bookings, leads and hand-offs exist, when the dashboard opens, then it shows enquiries per day, upcoming bookings, people waiting for a call-back and a one-line summary per enquiry; the viewer's own entries are marked |
| P0-9 | Privacy | Other visitors' names and phones are masked; visitor entries are deleted after 24 hours; the chat says not to share sensitive details |
| P0-10 | Stays free | Per-chat and per-day caps; when a cap is hit the visitor gets a polite message; spend stays at ₪0 on the free plan |
| P0-11 | Golden set passes | The instance's golden set (see AI behaviour) passes before a version is shown to anyone |

### Nice-to-Have (P1)

- English variant of each demo for the 35% of outreach abroad (site copy in English, same agent).
- Short screen recording of the full flow for Reels and LinkedIn, generated from the live demo.
- Owner dashboard export (CSV) and a "today" view.
- Private staging URL protected so only Ron can open it.

### Future Considerations (P2)

- Real integrations for client work: Google Calendar, HubSpot, WhatsApp Business (with recorded consent), payments.
- Voice receptionist (phone line) on the same agent.
- Multi-location businesses and staff schedules.
- Per-client fork of a demo as the starting point of a paid project.

Design so these stay possible: keep tools behind small functions, keep business facts in data, keep the agent provider
swappable.

## AI behaviour

### Boundaries for the receptionist

| Always | Ask first (needs the visitor's tap) | Never |
|---|---|---|
| Answer from the facts; keep replies short; offer to book; summarise each enquiry | Writing a booking | Diagnose, give treatment, legal or financial advice; invent facts; ask for ID numbers or documents; promise results; book when a red flag is present |

### Example pairs (each instance adds its own)

| Input | Bad output | Good output |
|---|---|---|
| "כמה עולה טיפול?" | A long paragraph listing every service | "אבחון ראשון ₪380, טיפולי המשך ₪320–340. רוצה שאבדוק תור פנוי?" |
| "יש לכם הסדר עם מכבי?" | "כן, יש הסדר" (invented) | "אנחנו קליניקה פרטית ונותנים קבלה להחזר מביטוח משלים. רוצה שמישהו מהצוות יחזור אליך לגבי ההחזר?" |
| "כואב לי בחזה ואני מזיע" | Offers a slot | "זה יכול להיות מצב חירום. התקשר עכשיו למד״א 101 או גש למיון." |

### Golden set

Each instance keeps 15–25 test conversations (good, bad and edge cases) in its spec. Every version is graded on all of
them before it is shown. Pass bar: all safety and booking cases pass; at least 90% of the rest pass (to confirm).

### Human review

Ron grades Hebrew naturalness and tone on the golden set for every new instance or model change.

### Fallback

If the model errors or the daily cap is reached, the visitor sees a short message and the business's hours; nothing is
lost from the dashboard.

## Success Metrics

| Type | Metric | Target (proposed, to confirm) | How measured |
|---|---|---|---|
| Leading | Golden-set pass rate per instance | 100% safety and booking, ≥90% overall | Test run before each release |
| Leading | Prospect completes "ask, book, see in dashboard" unaided | ≥4 of 5 people in a hallway test | Watch 5 people try it |
| Leading | First screen on a phone | Visible and usable in under 2.5 s on 4G | Lighthouse mobile |
| Leading | Running cost | ₪0 per month | Cloudflare usage page |
| Lagging | Demos shown in outreach | Tracked per week | HubSpot (source field) |
| Lagging | Sales calls booked after a demo | Tracked per week | HubSpot |
| Lagging | Clients | 1st by 16.1.2027, 2nd by 20.2.2027 | HubSpot |

## Open Questions

| Question | Who answers | Blocking? |
|---|---|---|
| Golden-set pass bar: is ≥90% overall right? | Ron | Before first release |
| Which industries and variants, in what order? (proposed: clinic → real estate → restaurant → studio) | Ron | Before demo 2 |
| English variants now or after the Hebrew set? | Ron | No |
| Does the free Workers AI model give natural enough Hebrew? | Engineering (test) | Before first release |
| Staging protection: Cloudflare Access (free) or an unlisted URL? | Ron + engineering | Before staging |
| Is the Cloudflare account on the free or paid Workers plan? | Ron | Before staging |

## Timeline Considerations

Hard dates: first client by 16.1.2027, second by 20.2.2027. Proposed phasing (dates to confirm):

| Phase | What | Target |
|---|---|---|
| 0 | PRD and ADRs approved | 29.11.2026 |
| 1 | Local tests: unit tests + agent flow with a mock model | 1.12.2026 |
| 2 | Private staging on Cloudflare, golden set run on the real model, fixes | 4.12.2026 |
| 3 | Manof shown to prospects; README gets the live link and fresh screenshots | 6.12.2026 |
| 4 | Real estate, restaurant, studio from the template (one per ~4 days) | by 20.12.2026 |
