# 07 — Search Architecture

**Sprint:** 6 — Definition (7)  
**Date:** 2026-08-05

## Purpose

Define how AAS provides **governed findability** across work objects and assets without treating search as a second SSOT or a standalone DAM product.

## Problem grounding

Sprint 3 XP-03 / findability waste and Sprint 4 SOL-AST-01 establish search as a first-class failure mode. Sprint 5 Asset Continuum hosts findability inside the OS.

## Role

Search is a **TL3 platform engine** producing tenancy-safe, eventually consistent projections for discovery. Authoritative identity and state remain in metadata/domain services.

## What is searchable (conceptual corpora)

| Corpus | Examples | Primary modules |
|--------|----------|-----------------|
| Work versions & pins | Titles, status, owners, labels | M1 |
| Assets & variants | Names, lineage tags, channel facets | M5 |
| Reviews / decisions | Subjects, states, stakeholders | M3 |
| Deliveries | Package names, acceptance state | M7 |
| Automations / agents | Portfolio inventory | M11, M13 |
| Handoff packages | Dependency catalogs | M2 |
| People/workspaces (directory) | Membership directory facets | M0 |

Media binary content search (speech-to-text, visual embeddings) is an **optional expansion facet**—not required for core findability architecture **(Assumption: phased)**.

## Index lifecycle

```
Domain mutation / event
  → Index updater (async)
  → Tenancy-scoped documents in Index plane
  → Query API conceptual (authz-filtered)
  → Click-through revalidation against domain SSOT
```

## Query principles

1. **Authz before results** — filters apply as security controls, not cosmetic UI filters.  
2. **Tenancy contamination forbid** — client A queries never return client B masters.  
3. **Progressive facets** — creators see simple find; enterprises add brand/portfolio facets.  
4. **Pin awareness** — distinguish working vs published consumable.  
5. **Staleness honesty** — if index lag exceeds threshold, Observability signals; UI logic may warn (without designing UI).

## Ranking & relevance (architectural)

Relevance combines textual match with **operational signals**: recency in project, publish state, ownership, and optionally capacity/cost tags. Ranking must not surface unauthorized pre-release items to externals.

## Federation search

When assets live in external DAMs:

- AAS may index **federated references** and declared metadata.  
- Deep content search may call peer capabilities via Integration Brokers.  
- Conflict: peer deletes → index tombstones; OS registration state updates via sync events.

## Failure modes

| Failure | Behavior |
|---------|----------|
| Index unavailable | Degrade to constrained metadata queries; do not invent results |
| Poison document | Quarantine; rebuild from SSOT |
| Authz bug class | Treated as Sev-1 security defect |

## Module mapping

Primary consumer: **M5**. Also M1, M2, M3, M7, M11. Depends on Events + Storage index plane + Permissions.

## Open decisions

- One global index vs per-tenant indexes.  
- Depth of media intelligence search.  
- Near-real-time vs batch reindex SLAs.

## Explicit exclusions

No query DSL specification, no engine product selection, no schema mappings.
