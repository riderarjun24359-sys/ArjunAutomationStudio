# 06 — Storage Architecture

**Sprint:** 6 — Definition (6)  
**Date:** 2026-08-05

## Purpose

Define **logical storage tiers and responsibilities** for AAS. This is not database schema design, table layout, SQL, or ORM modeling.

## Thesis

Storage is a set of **planes with different durability, consistency, and sovereignty characteristics**. AAS orchestrates identity and policy across planes and may **federate** external systems of record (Sprint 4/5 assumption)—it need not monopolize all bytes.

## Logical planes (TL1)

| Plane | Holds | Consistency | SSOT? |
|-------|-------|-------------|-------|
| **Metadata / state plane** | Workspace, membership, version identity, decisions, grants, commercial states, portfolio records | Strong for authz/truth mutations | Yes for OS state |
| **Object / media plane** | Binaries, packages, proxies, delivery artifacts (or references) | Integrity-checked; movement async | Bytes may be federated |
| **Index plane** | Search/findability structures | Eventual | Never SSOT |
| **Audit / evidence plane** | Security/governance evidence, decision timestamps, access history | Append-oriented | Yes for audit questions |
| **Federation reference plane** | Pointers + sync cursors to external DAM/storage/craft peers | Peer-bounded | External peer may be SoR for bytes |

## Tiering by access pattern

| Tier | Intent | Examples of content |
|------|--------|---------------------|
| Hot interactive | Review proxies, active project metadata | Current pin proxies |
| Warm production | Active masters / working sets | Campaign in flight |
| Cold / archive | Accepted deliveries, legal hold, offboarded pockets | Closed projects |
| Ephemeral scratch | In-flight processing intermediates | Media job temp |

Promotion/demotion is policy-driven (retention, cost, project lifecycle)—not ad hoc deletion.

## Responsibilities by plane

### Metadata / state plane

- Owns OS object identity families (see Data Architecture).  
- Enforces tenancy keys and referential integrity at conceptual level.  
- Never stores unbounded media blobs as opaque ungoverned dumps.

### Object / media plane

- Stores or references large objects with checksum/integrity evidence.  
- Supports ranged/partial access patterns for proxies **(Assumption)**.  
- Separates master vs derivative classes via metadata links.

### Index plane

- Derived from events/metadata changes.  
- Rebuildable; corruption cannot redefine truth.  
- Tenancy-scoped documents only.

### Audit / evidence plane

- Immutable-enough history for governors and external offboarding disputes.  
- Correlates to Observability but serves compliance/accountability, not dashboards alone.

### Federation reference plane

- Declares external SoR, ownership, sync health, conflict policy.  
- Aligns with Extension Fabric / Integration Architecture (SOL-GOV-03).

## Contamination & tenancy storage rules

1. Physical or logical isolation must make cross-client silent reads impossible by default.  
2. Shared infrastructure (if any) still requires tenancy tags on every record/object.  
3. External pocket access issues **capability-limited references**, not open bucket listing.

## Lifecycle alignment

| Workspace/project state | Storage effect |
|-------------------------|----------------|
| Active | Hot/warm tiers |
| Paused | Reduce hot footprint; retain integrity |
| Archived | Cold tier; read mostly via governors |
| Offboarded external | Revoke live refs; retain audit evidence |

## Backup, DR, retention (architectural)

- Metadata and audit require higher RPO/RTO ambition than scratch.  
- Media DR may leverage federated peer capabilities.  
- Retention policies inherit via Workspace Engine; legal hold overrides casual delete.  
Exact numeric objectives are **open decisions**.

## Module mapping

| Module | Storage planes used |
|--------|---------------------|
| M0–M4, M8–M11 | Metadata + audit primarily |
| M5–M7, M6 | Object/media + federation + metadata |
| M1/M2 | Metadata + integrity evidence |
| Search | Index plane |
| M13 | May read/write via governed ports only |

## Open decisions

- Single vs multi-region metadata.  
- Object store technology class.  
- How aggressively to cache federated bytes inside AAS.  
- Encryption key custody model (see Security Architecture).

## Explicit exclusions

No table/column designs, no SQL DDL, no document collection schemas, no vendor bucket product mandates.
