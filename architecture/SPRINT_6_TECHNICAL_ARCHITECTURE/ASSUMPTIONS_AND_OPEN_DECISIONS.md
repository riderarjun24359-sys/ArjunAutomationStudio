# Assumptions and Open Decisions

**Sprint:** 6  
**Date:** 2026-08-05

## Labeling convention

| Label | Meaning |
|-------|---------|
| **(Assumption)** | Architectural hypothesis beyond prior verified evidence |
| **Open decision** | Intentionally undecided; must not block architecture docs |
| **Carried** | From Sprint 4/5; still in force |

## Assumptions carried from Sprint 4/5 (still open)

1. **(Assumption, Carried)** Organizations will accept an automation-studio operating model.  
2. **(Assumption, Carried)** Multi-DAM / multi-tool federation persists.  
3. **(Assumption, Carried)** Usage can be attributed to work units/spaces for cost envelopes.  
4. **(Assumption, Carried)** Capacity/burnout can be operationalized with WIP/wait (+ optional pulse).  
5. **(Assumption, Carried)** Brand rules partially machine-checkable; residual human judgment.  
6. **(Assumption, Carried)** Payment/finance remain external; commercial emits milestone events.  
7. **(Assumption, Carried)** Nested workspaces match agency/enterprise tenancy.  
8. **(Assumption, Carried)** Progressive complexity serves creators and enterprises on one kernel.

## Assumptions introduced or emphasized in Sprint 6

9. **(Assumption)** Logical modularity is mandatory; physical service decomposition may follow a modular-monolith continuum.  
10. **(Assumption)** At-least-once event delivery with idempotent consumers is the default reliability posture.  
11. **(Assumption)** Interactive and heavy-media paths must be schedulably isolated.  
12. **(Assumption)** Multiple client shells can share one client platform with capability facets.  
13. **(Assumption)** Hybrid RBAC + resource grants + policy attributes fits creative ops authorization.  
14. **(Assumption)** Edge/location-adjacent media pools will be needed for some film/TV tenants.  
15. **(Assumption)** Search media-intelligence (ASR/visual) is optional phased expansion, not core-path dependency.  
16. **(Assumption)** Tenant org is data controller; platform acts as processor depending on deployment model.

## Open decisions (technology-neutral)

| Area | Open decision |
|------|---------------|
| Runtime packing | Modular monolith vs many services vs mesh |
| Datastore technology classes | Specific engines for metadata/object/index |
| Event backbone product | Bus implementation |
| Identity mix | IdP-only vs platform accounts vs hybrid |
| Realtime transport | Subscription technology for collaboration |
| Plugin isolation | In-process vs out-of-process sandbox tech |
| Cloud/on-prem/hybrid default | Topology commitment |
| Key custody | Platform vs customer-managed keys |
| Numeric SLOs | Latency/RPO/RTO numbers |
| Regional active model | Active-passive vs constrained multi-active |
| Chat depth | Built-in messaging vs peer bridges only |
| Pack distribution | Future curated marketplace or not |
| Workflow/saga tool | Engine product vs custom process managers |
| CI/CD toolchain | Not mandated in this sprint |

## What Sprint 6 deliberately did not decide

- Languages, frameworks, libraries, package managers  
- Concrete API/RPC/OpenAPI designs  
- Database schemas / ORM models  
- UI wireframes or design systems  
- Cloud vendor as a requirement  
- Shipping sequence of modules  

## Risk if assumptions fail

| If this fails… | Technical implication |
|----------------|-----------------------|
| Federation impossible in a segment | Narrower storage scope still via same planes—not a separate product |
| Eventual search lag unacceptable | Strengthen sync metadata query paths; still no search-as-SSOT |
| Edge media required everywhere | Topology tilts hybrid earlier; engines unchanged |
| Orgs reject studio model | Remain architecture-only; do not mimic suite point tools |
| Cost attribution weak | M10 stays directional; honesty over fake precision |

## Evidence gaps (not filled here)

Sprint 3/5 evidence gaps (hours lost, freelancer IP dispute rates, a11y ownership rates, etc.) remain open. Sprint 6 does not invent measurements.
