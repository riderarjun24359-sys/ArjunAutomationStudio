# 13 — Data Architecture

**Sprint:** 6 — Definition (13)  
**Date:** 2026-08-05

## Purpose

Define **conceptual data domains and ownership** for the AAS OS. This is not database schema, table design, SQL, or ORM modeling.

## Thesis

All modules share one **conceptual object model** (Sprint 5). Data architecture assigns **ownership of truth** per domain family and clarifies what may be derived, federated, or ephemeral.

## Object families (conceptual)

| Family | Meaning | Authoritative owner |
|--------|---------|---------------------|
| Workspace / project | Tenancy boundaries & lifecycle | Workspace Engine / M0 |
| Membership / role binding | Who belongs with which slot | M0 + Permissions |
| External grant | Time-bound pocket access | M8 |
| Work version / pin | Version identity & consumable publishes | M1 |
| Handoff package / dependency catalog | Integrity packages | M2 |
| Decision / review cycle | Owned judgments bound to versions | M3 |
| Commercial boundary state | Rounds, milestones, scope locks | M4 |
| Asset / variant lineage | Findable assets & governed derivatives | M5 |
| Media job / movement record | Logistics & processing state | M6 (+ Media Engine) |
| Delivery package / acceptance | Ship closure | M7 |
| Capacity / WIP signal | Wait vs craft operationalization | M9 |
| Cost / usage attribution | Tool/AI/compute meters | M10 |
| Policy / brand rule set | Control overlays | M11 |
| Automation / plugin instance | Portfolio inventory | M11 + M13 |
| Inclusive quality check | A11y ownership & results | M12 |
| Federation reference | External SoR pointers | Integration / M5 adjacency |
| Audit evidence | Accountability history | Audit plane (cross-cutting) |

## Ownership rules

1. **Single writer for authoritative fields** of each family; others read or propose.  
2. **Derived data** (search docs, rollups, presence) is never authoritative.  
3. **Federated peers** may own bytes or finance ledgers; AAS owns orchestration identity and policy binding.  
4. **Cross-family links** use stable identifiers; silent deep copies across clients are forbidden.  
5. **Lineage** for variants and processing outputs is mandatory when created inside OS.

## Data classification (sensitivity)

| Class | Examples | Controls |
|-------|----------|----------|
| Public-within-space | Titles, non-sensitive status | Membership read |
| Internal craft | Working versions, comments | Role-scoped |
| Pre-release sensitive | Unreleased media, scripts | M8 protection overlays |
| Commercial | Rates, round limits | Restricted roles |
| Security/audit | Grants, denials, credential events | Governor/security |
| Personal | User profile facets | Privacy minimization |

## Consistency & retention (domain view)

| Family | Retention intent |
|--------|------------------|
| Versions/pins/decisions/acceptances | Long-lived; project archive retains accountability |
| Grants | Live until expiry; evidence retained after revoke |
| Media scratch | Short; intermediates purgeable |
| Cost/capacity rollups | Analytical retention policy |
| Presence | Ephemeral |

Exact retention periods are policy-driven open decisions.

## Controllers vs processors (conceptual)

- **Tenant org** is the primary controller of creative work data.  
- AAS platform operates as processor under tenant policy **(Assumption: deployment model dependent)**.  
- External peers process only declared data classes via brokers.

## Anti-patterns

- Each module with a private “User” or “Asset” identity  
- Search index as inventory of record  
- Chat transcripts as decision archive  
- Unowned automation output objects  

## Module mapping

Directly realizes Sprint 5 shared object model; aligns with Storage planes (metadata vs object vs index vs audit vs federation).

## Open decisions

- Global ID strategy (ULID/UUID class—not mandated here).  
- Soft-delete vs event-sourced history depth.  
- Cross-region residency constraints per data class.

## Explicit exclusions

No ERDs, no table/column lists, no migration plans, no document collection schemas.
