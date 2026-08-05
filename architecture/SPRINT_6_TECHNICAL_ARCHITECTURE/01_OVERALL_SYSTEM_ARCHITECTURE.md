# 01 — Overall System Architecture

**Sprint:** 6 — Definition (1)  
**Date:** 2026-08-05

## Purpose

Define the end-to-end technical architecture of Arjun Automation Studio as **one platform** that realizes the Sprint 5 product OS.

## System statement

AAS is a **creative work automation platform**: nested workspace tenancy, shared object identity, domain capability services, platform engines (workspace, media, search, events, extensions), and cross-cutting security/policy/observability—coexisting with external craft tools, federated records, identity providers, finance, and compute peers.

## Architectural style (pattern-level)

**(Assumption)** A **modular monolith-or-services continuum** is acceptable: logical modularity is mandatory; physical decomposition is an open deployment decision. Preferred coupling patterns:

| Pattern | Use |
|---------|-----|
| Shared kernel context | Tenancy, ownership, policy for all operations |
| Domain services (logical) | M1–M12 behaviors |
| Platform engines | Shared heavy/cross-cutting mechanisms |
| Event-driven signals | Async cross-domain facts (publish, expiry, QC, usage) |
| Sync command path | User-initiated mutations needing immediate consistency |
| Federation adapters | External systems of record / craft peers |
| Policy enforcement points | Permissions and security at kernel boundaries |

## Major building blocks

```
[Client shells / Presentation Logic]
            │
            ▼
[API Gateway / Edge façade — conceptual access boundary only]
            │
            ▼
┌──────────────── Studio Kernel (M0 / TL2) ────────────────┐
│ Tenancy · Ownership · Roles · Policy · Security · Audit   │
└───────────────┬───────────────────────────┬───────────────┘
                │                           │
     ┌──────────▼──────────┐     ┌──────────▼──────────┐
     │ Domain Services     │     │ Platform Engines    │
     │ M1–M12              │◄───►│ Workspace · Media   │
     │                     │     │ Search · Events     │
     │                     │     │ Plugins · Brokers   │
     └──────────┬──────────┘     └──────────┬──────────┘
                │                           │
                └────────────┬──────────────┘
                             ▼
              [Logical storage & index planes]
                             │
                             ▼
              [Infrastructure topology / compute pools]
                             ▲
                             │
              [External peers via Extension Fabric]
```

*Note:* “API Gateway / Edge façade” names a **boundary concept** (authn termination, tenancy attachment, rate/abuse controls)—not an endpoint specification or product choice.

## Control flows (conceptual)

### Interactive work path

1. Client projects active workspace context (org → brand → project/channel → work object).  
2. Kernel validates membership, role, and policy.  
3. Domain service mutates or queries shared object families.  
4. Events emit for interested domains (capacity, cost, audit, notifications).  
5. Presentation refreshes from authoritative domain state—not from client-invented truth.

### Heavy media / logistics path

1. Logistics or Asset domain requests movement/transform.  
2. Media Processing Engine schedules work on appropriate compute pool.  
3. Object/media plane stores or references results; metadata plane updates lineage.  
4. Truth/publish pins remain authoritative for consume.  
5. Cost and performance signals attributed to workspace.

### External collaboration path

1. Boundary domain issues time-bound grant against attached objects.  
2. Permissions/Security constrain session.  
3. Collaboration plane allows review/consume within pocket.  
4. Expiry/offboard events revoke access; audit retains evidence.

### Extension / automation path

1. Declared plugin or integration runs under portfolio ownership (M11/M13).  
2. Runtime enforces workspace policy and least privilege.  
3. Outputs register into OS object identity (no second SSOT).  
4. Usage meters feed Cost Transparency.

## Consistency model (architectural)

| Data class | Consistency intent |
|------------|--------------------|
| Version identity / publish pins | Strong consistency for authoritative reads |
| Membership / grants | Strong for authz decisions |
| Search indexes | Eventual; must not be SSOT |
| Capacity/cost rollups | Eventual analytical |
| Presence / typing indicators | Ephemeral best-effort |
| Federated external records | Consistency bounded by peer SLAs; OS stores references + sync state |

## Failure & recovery stance

- Domain mutations are **recoverable** where creative ops require undo/replay (P3 safe change).  
- Media jobs are **retryable with idempotent identity**.  
- External grant expiry fails closed.  
- Integration outages degrade peer features without corrupting kernel truth.  
- Observability must distinguish user-wait vs system-fault (P4).

## Mapping to product OS

See [SYSTEM_LAYERS.md](./SYSTEM_LAYERS.md) and [MODULES_TO_TECH_MAP.md](./MODULES_TO_TECH_MAP.md). Overall architecture preserves Sprint 5 one-OS rule: components are facets of one platform, not disconnected products.

## Open decisions (non-blocking)

- Physical service granularity (modular monolith vs service mesh continuum).  
- Synchronous vs asynchronous dominance per domain mutation class.  
- Degree of on-prem / edge / cloud split for media-heavy tenants.

## Forbidden drift

This document intentionally omits endpoint lists, schemas, framework names, and UI layouts.
