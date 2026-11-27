# ADR-0001: Record architecture decisions as ADRs in docs/decisions

**Status:** Proposed
**Date:** 2026-11-27
**Deciders:** Ron Mikhailov

## Context

The demos are built with AI coding agents and will be cloned into client projects. Without a written record, the
reasons behind choices (why Cloudflare, why this model, why approval before booking) live only in chat history, and a
future agent or reviewer may undo them by accident. The repository is public, so the reasoning is also part of the
portfolio.

## Decision

Record each significant decision as one Markdown file in `docs/decisions/NNNN-title-with-dashes.md`, using the ADR
format of Anthropic's Engineering plugin (`/architecture`): Status, Date, Deciders, Context, Decision, Options
Considered, Trade-off Analysis, Consequences, Action Items. One decision per file; the title states the decision.
A changed decision gets a new ADR, and the old one is marked `Superseded by ADR-NNNN`. Product requirements live
separately in `docs/prd/`.

## Options Considered

### Option A: Anthropic Engineering plugin format (chosen)
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | Free, already installed |
| Scalability | Fine for dozens of ADRs |
| Team familiarity | Generated and read by the same plugin Ron uses |

**Pros:** No custom tooling; options table makes trade-offs explicit; works in chat, Cowork and Claude Code.
**Cons:** Not byte-identical to MADR, so MADR-specific tools won't parse it.

### Option B: MADR 4.0
| Dimension | Assessment |
|-----------|------------|
| Complexity | Low |
| Cost | Free |
| Scalability | Good; has tooling |
| Team familiarity | New |

**Pros:** Widely used community standard.
**Cons:** A second format to maintain next to what the plugin writes.

### Option C: Ruflo `ruflo-adr`
| Dimension | Assessment |
|-----------|------------|
| Complexity | High (needs `ruflo-core` MCP server) |
| Cost | Free |
| Scalability | Good; indexes ADRs and checks diffs against them |
| Team familiarity | New |

**Pros:** Compliance checks of code against ADRs.
**Cons:** `ruflo-core` hooks run unpinned `ruflo@latest` via npx on every command and edit, record every command, and
emit a permission "allow" verdict; too much for a portfolio repo today.

## Trade-off Analysis

The plugin format gives most of MADR's value with no extra tooling. Compliance checking (Option C) is valuable but
its install footprint and supply-chain risk outweigh it at this size.

## Consequences

- Easier: any agent can read `docs/decisions/` before changing architecture.
- Harder: discipline to write an ADR when a decision changes.
- Revisit: Option C if the number of demos and contributors grows.

## Action Items

1. [ ] Ron reviews ADR-0001…0010 and marks each Accepted or Rejected.
2. [ ] Add a rule to the repo's agent instructions: read `docs/decisions/` before changing architecture.
