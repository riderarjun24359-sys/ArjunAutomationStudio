# 03 — Backend Architecture

**Sprint:** 6 — Definition (3)  
**Date:** 2026-08-05

## Purpose

Define **logical service and domain concerns** that realize product modules M0–M12 on the server side. This is not framework selection and not API specification.

## Architectural role (TL4 + TL2 + TL3)

Backend architecture is the **authoritative execution plane** for OS mutations, policy enforcement, orchestration, and durable state transitions.

## Domain service map (logical)

| Logical service | Module | Core responsibility |
|-----------------|--------|---------------------|
| Kernel Context Service | M0 | Resolve tenancy, ownership, membership for every call |
| Truth Service | M1 | Version identity, publish pins, consume integrity |
| Handoff Service | M2 | Design–build packages; dependency/catalog integrity |
| Decision Service | M3 | Review cycles; decision routing; timestamps/owners |
| Commercial Service | M4 | Bind rounds/milestones to workflow states |
| Asset Service | M5 | Registration, findability governance, variant lineage |
| Logistics Service | M6 | Movement/sync orchestration; perf discipline hooks |
| Ship Service | M7 | Delivery packages, QC gates, acceptance closure |
| Boundary Service | M8 | External grants, pocket lifecycle, protection flags |
| Capacity Service | M9 | WIP/wait orchestration; cadence signals |
| Cost Service | M10 | Attribution of tool/AI/compute usage to work units |
| Control Service | M11 | Brand gates, automation portfolio, integration policy |
| Inclusive Quality Service | M12 | A11y ownership/checks in review & delivery paths |

Platform engines (Workspace, Media, Search, Events, Plugins, Brokers) are **not** domain services; domains *use* them.

## Internal structure of a domain service

Each logical domain service follows the same internal pattern:

```
┌─ Inbound ports (commands / queries / event handlers) ─┐
│  Authz context already attached by kernel             │
├───────────────────────────────────────────────────────┤
│  Domain policy & invariants                           │
├───────────────────────────────────────────────────────┤
│  Domain model operations (conceptual object families) │
├───────────────────────────────────────────────────────┤
│  Outbound ports: persistence · engines · events       │
└───────────────────────────────────────────────────────┘
```

This is **ports-and-adapters as a pattern**, not a framework mandate.

## Command vs query vs reaction

| Path | Use |
|------|-----|
| Command | Intentional state change (publish, grant, accept, route) |
| Query / projection | Read models for shells; never bypass authz |
| Reaction | Event handlers updating capacity, cost, search, notifications |

## Cross-domain orchestration

Prefer:

1. **Direct sync call** within a single user intent that must be atomic (e.g., publish pin creation under policy).  
2. **Domain events** for fan-out (capacity wait signals, cost meters, search reindex, grant expiry).  
3. **Sagas / process managers (conceptual)** for long-running logistics and delivery pipelines—compensating actions required.

Avoid chatty cross-domain cycles. Sprint 4 dependency edges inform allowed call direction (e.g., Decision depends on Truth identity; Cost observes, does not invent truth).

## Kernel interception

Every inbound operation passes conceptual enforcement points:

1. Authenticated principal (identity federation possible).  
2. Active workspace context binding.  
3. Permission check (role + grant + object ACL concepts).  
4. Policy hooks (brand, retention, external rules).  
5. Audit record for security/governance-relevant actions.

## Transaction & idempotency stance

- Security-sensitive and truth mutations require clear commit boundaries.  
- Media and integration jobs use **idempotency keys** tied to work-unit identity.  
- Partial failures in multi-step logistics leave inspectable states (P3, P4).

## Multi-tenancy model (backend)

Nested workspaces (org → client/brand → project/channel → external pocket) are first-class in Kernel Context Service. Domain data is partitioned by tenancy keys; cross-tenant access only via explicit publish/grant paths (contamination rule CA-P0-1).

## Backend ↔ engines contracts (conceptual)

| Domain need | Engine |
|-------------|--------|
| Resolve context stack / inheritance | Workspace Engine |
| Transform/proxy/move media | Media Processing |
| Findability queries | Search |
| Emit/consume signals | Event Bus |
| Run governed automation pack | Plugin Runtime |
| Talk to external peer | Integration Broker |

## Mapping to quality attributes

- **Safe change:** Decision/Truth/Ship expose recoverable states.  
- **Observability:** domains emit structured operational events.  
- **Testability:** domain invariants isolatable from engines via ports.  
- **Security:** Boundary + Control services never bypassable by brokers.

## Open decisions

- Process isolation boundaries between domains.  
- Shared database vs database-per-domain (logical modularity mandatory either way).  
- Workflow engine product vs custom process managers for sagas.

## Explicit exclusions

No endpoint lists, OpenAPI, RPC method catalogs, ORM models, or server framework selection.
