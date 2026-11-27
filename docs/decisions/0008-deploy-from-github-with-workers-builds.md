# ADR-0008: Deploy each demo from GitHub with Cloudflare Workers Builds

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

Claude works from a cloud workspace that cannot reach the Cloudflare API, and the Cloudflare MCP connector can't upload
a ~2 MB Worker bundle (code passes through the tool call; the connector's sandbox blocks fetching files). Ron wants to
update demos from anywhere, including his phone.

## Decision

The repository `ronmikailov/RonVox` is connected to Cloudflare Workers Builds, one Worker per demo folder (root
directory = folder, build `npm run build`, deploy `npx wrangler deploy`, Worker name = `name` in that folder's
`wrangler.jsonc`). A push to `main` builds and deploys. Staging comes before showing (see PRD phasing).

## Options Considered

### Option A: Workers Builds from GitHub (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low after a one-time connection |
| Cost | Free build minutes |
| Scalability | One Worker per folder in a monorepo |
| Team familiarity | Git push |

**Pros:** No tokens in chat; deploy from anywhere; build logs readable through the connector.
**Cons:** One-time GitHub app connection by Ron.

### Option B: Upload through the Cloudflare MCP connector
**Pros:** No Git step. **Cons:** Bundle too large to pass; blocked.

### Option C: `wrangler deploy` from Ron's PC
**Pros:** Standard. **Cons:** Every update needs the PC.

### Option D: GitHub Actions with an API token secret
**Pros:** Flexible. **Cons:** Ron must create and store a token; more setup.

## Trade-off Analysis

Option A is the only route that needs no credentials in chat and no PC per update.

## Consequences

- Easier: continuous deployment; history of every deploy.
- Harder: anything pushed to `main` deploys, so testing must happen before the push (or on a branch preview).
- Revisit: add branch previews for staging if needed.

## Action Items

1. [ ] Ron connects the repo in Workers & Pages (one time), Worker `manof-demo`, root `clinic`.
2. [ ] Decide staging approach (PRD open question).
