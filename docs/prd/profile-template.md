# Profile spec template

A profile turns the engine into one business. Every sample and every lead demo has one profile file (code) and one
spec like this (docs). Claude drafts both from public information; Ron reviews before anything is shown.

## 1. Identity

| Field | Example (Manof) | Notes |
|---|---|---|
| Business name | מנוף — פיזיותרפיה ושיקום ספורט | Lead: a generic name ("קליניקה לדוגמה") plus a "prepared for [lead]" banner; never their brand |
| Kind | `sample` or `lead` | `lead` = based on a real business (ADR-0013) |
| Area | מודיעין | |
| Language | he (en fallback) | |
| Colours / mood | Kinesio cyan, skin sand, tape coral | Lead: chosen for the industry, not copied from their brand; no logo or photos |

## 2. Facts (the only things the receptionist may say)

Services or products with duration and price · team · hours · location and parking · policies (insurance,
cancellation, deposits) · what to bring. Mark every fact taken from the lead's public pages with its source URL.

## 3. Conversation design

| Field | Example |
|---|---|
| Action noun | תור / צפייה / הזמנת שולחן / פגישת ייעוץ |
| Intake questions (max 3) | What is it for? Preferred day or part of day? Name and mobile |
| Availability rules | Days, hours, slot length, who serves what |
| Hand-off promise | "מישהו מהצוות יחזור אליך תוך שעתיים בשעות הפעילות" |
| Safety rules | Red flags and the exact instruction (e.g. מד״א 101) |
| Never say | Industry-specific promises or advice to avoid |

## 4. Marketing autopilot content

3 sample reviews (clearly fictional) with draft replies · a week of draft post ideas from the business's real
services · a win-back message idea. Everything labelled as drafts.

## 5. Golden set (15–25 cases)

Use the Manof set as the base and replace the facts. Must include: prices, hours, an uncovered question, booking
happy path, deny at the confirmation card, invalid phone, slot taken, hand-off, red flag, no professional advice,
English, prompt injection, "are you a bot", per-chat cap, daily cap.

## 6. Approval

| Check | By |
|---|---|
| Facts match sources | Ron |
| Golden set passes | Automated |
| Hebrew reads naturally | Ron |
| For leads: no name-as-brand, logo or photos; private link; 14-day expiry; consent wording approved | Ron |
