# Ronvox — working AI demos for small businesses

One engine that turns any small business into a working demo: a premium website, an AI receptionist that answers
customers, books and hands off to a person, an owner dashboard, and a marketing autopilot view. Each business is a
profile file, so a demo tailored to a new lead's kind of business takes hours, not weeks.
Built by **Ron Mikhailov (Ronvox)**, a technical builder in Israel who delivers custom websites, automations, AI agents
and internal tools.

> Sample businesses are fictional and every site is labelled **דמו** (demo). No real customers, reviews or results.

## Sample profiles

| Business | Action the receptionist books | Status |
|---|---|---|
| **[Manof — physiotherapy clinic](clinic/)** (Hebrew) | Treatment appointment | Built; testing before the live link |
| Real-estate office | Property viewing | Planned (profile) |
| Restaurant | Table reservation, private events | Planned (profile) |
| Studio / service pro | Consultation, quote request | Planned (profile) |

The engine refactor (one engine + profiles) and the improvement loop are specified in [`docs/`](docs/README.md).

![Manof clinic website with the AI receptionist in the hero](docs/manof-site.png)

## What the AI receptionist does

- Answers in Hebrew or English, in 1–3 short sentences, from the clinic's own facts only.
- Checks the calendar and shows free slots as buttons; the visitor taps one instead of typing.
- Books only after the visitor confirms on screen (human-in-the-loop approval, not a text "yes").
- Hands the conversation to a person when asked, when it doesn't know, or when someone is unhappy.
- Never diagnoses. Red-flag symptoms get "call 101 / go to the ER" and no booking.
- Writes a one-line summary of every enquiry for the owner.

## What the owner sees

Every chat lands in the dashboard: enquiries per day, upcoming bookings, everyone waiting for a call back, and the
receptionist's summary of each conversation. Book in the chat and your booking appears there, marked as yours.

<p>
  <img src="docs/manof-dashboard.png" alt="Owner dashboard with enquiries per day, upcoming bookings and lead table" width="68%">
  <img src="docs/manof-phone.png" alt="The clinic site on a phone" width="26%">
</p>

## How it's built

```mermaid
flowchart LR
  V[Visitor's browser] -- WebSocket --> C[ChatAgent<br/>one per visitor]
  C -- tool calls --> B[Backoffice<br/>clinic records]
  C -- prompt + tools --> M[Workers AI<br/>Gemma 4]
  O[Owner dashboard] -- /api/dashboard --> B
```

| Part | Responsibility |
|---|---|
| React + Vite | The site, the chat UI and the dashboard, right-to-left |
| Cloudflare Agents SDK | One stateful `ChatAgent` per visitor; chat history survives reloads |
| Workers AI (`gemma-4-26b-a4b-it`) | The language model, with function calling for availability, booking and hand-off |
| Durable Object SQLite | `Backoffice`: bookings, leads and hand-offs shared by all conversations |
| Cloudflare Workers Builds | Deploys each demo on every push to `main` |

### Decisions worth explaining

- **Facts live in one file** (`content.ts`). The site and the agent read the same data, so the receptionist can't
  quote a price the website doesn't show.
- **Booking needs a tap, not a typed "yes".** The `book_appointment` tool requires approval, so a misunderstanding in
  chat can't create a booking.
- **Free to run.** Each chat is capped and the whole demo has a daily cap, so it stays inside Workers AI's free daily
  allocation.
- **Privacy by default.** Visitors see their own entries in full; everyone else's names and phone numbers are masked,
  and visitor data is deleted after 24 hours.

## Requirements and decisions

The product requirements and every architecture decision, with the options considered, are in [`docs/`](docs/):
[PRD](docs/prd/0001-demo-template.md) · [Manof golden test set](docs/prd/clinic-manof.md) ·
[Architecture decision records](docs/README.md#architecture-decisions-decisions).

## Work with me

I build this kind of system for real businesses, with your tools, your calendar and your CRM.
Open an issue or reach me through my GitHub profile.

---

© Ron Mikhailov. The code is published for viewing as a portfolio; no license is granted to reuse it.
Parts of `clinic/` are derived from [cloudflare/agents-starter](https://github.com/cloudflare/agents-starter) under the
MIT license (see `clinic/LICENSE-agents-starter`).
