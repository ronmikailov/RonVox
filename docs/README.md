# Docs

## Product requirements (`prd/`)

| Doc | What |
|---|---|
| [PRD-0001](prd/0001-demo-template.md) | The demo template: website + AI receptionist + owner dashboard |
| [Manof clinic](prd/clinic-manof.md) | First instance: business facts, flows, safety boundary, golden test set |

## Architecture decisions (`decisions/`)

| ADR | Decision | Status |
|---|---|---|
| [0001](decisions/0001-record-decisions-as-adrs.md) | Record decisions as ADRs in `docs/decisions` | Proposed |
| [0002](decisions/0002-one-cloudflare-worker-per-demo-on-agents-sdk.md) | One Cloudflare Worker per demo, on the Agents SDK | Proposed |
| [0003](decisions/0003-workers-ai-gemma-4-on-free-allocation.md) | Workers AI Gemma 4 within the free allocation, with caps | Proposed |
| [0004](decisions/0004-backoffice-durable-object-sqlite.md) | Shared records in one Backoffice Durable Object (SQLite) | Proposed |
| [0005](decisions/0005-booking-requires-on-screen-approval.md) | Booking only after an on-screen tap | Proposed |
| [0006](decisions/0006-mask-others-and-delete-visitor-data-after-24h.md) | Mask other visitors; delete visitor data after 24 hours | Proposed |
| [0007](decisions/0007-single-content-file-for-site-and-agent.md) | One content file for site and agent | Proposed |
| [0008](decisions/0008-deploy-from-github-with-workers-builds.md) | Deploy from GitHub with Workers Builds | Proposed |
| [0009](decisions/0009-public-repo-without-license.md) | Public repository, no license | Proposed |
| [0010](decisions/0010-monorepo-one-folder-per-demo.md) | One repository, one folder per demo | Proposed |

A changed decision gets a new ADR; the old one is marked "Superseded by ADR-NNNN".
