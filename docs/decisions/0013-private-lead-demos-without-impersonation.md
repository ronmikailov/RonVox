# ADR-0013: Lead demos are private, "prepared for" the lead, and never impersonate the real business

**Status:** Proposed
**Date:** 2026-11-28
**Deciders:** Ron Mikhailov

## Context

The strongest pitch is a demo built for the lead's own business. But a page that uses a real business's name, logo or
photos, with a working chat that collects names and phones, could be mistaken for the real business by its customers.
That would be impersonation and collection of personal data under a false identity, whatever the intent. First contact
in Israel is also limited by Section 30A (first message asks consent only).

## Decision

A lead profile uses the lead's public facts (services, hours, wording, area) but:

- the site's brand is a generic name (e.g. "קליניקה לדוגמה במודיעין"), with a banner on every screen:
  "הדמו הוכן עבור [העסק]. זה לא האתר הרשמי שלו";
- no logo, photos or copied text from the lead; colours chosen for the industry;
- reachable only by an unguessable link, `noindex`, excluded from the portfolio;
- expires 14 days after creation, or earlier on request;
- the chat states it is a demo and collects test details only.

The link is sent only after the lead agrees to receive it (lawyer-approved consent wording).

## Options Considered

### Option A: "Prepared for" demo without the lead's brand (chosen)
**Pros:** Feels personal (their services, hours, words) without pretending to be them; safe to share.
**Cons:** Slightly less "wow" than seeing their own logo.

### Option B: Full look-alike with their name and logo, private link
**Pros:** Maximum wow. **Cons:** Works as a fake of the real business if forwarded; personal data collected under
their name; copyright in logos and photos.

### Option C: Only fictional samples, no lead tailoring
**Pros:** Zero risk. **Cons:** Loses the 24-hour tailored pitch.

## Trade-off Analysis

Option A keeps almost all of the persuasion while removing the impersonation and data risks.

## Consequences

- Easier: sending demos without legal worry; prospects can forward them safely.
- Harder: copy must make the "prepared for" framing feel personal.
- Revisit: with the lead's written consent, a branded version can be built as paid discovery work.

## Action Items

1. [ ] Engine: `kind: lead` profiles render the banner, `noindex`, and an expiry date.
2. [ ] Ron: get the consent wording approved by a lawyer.
