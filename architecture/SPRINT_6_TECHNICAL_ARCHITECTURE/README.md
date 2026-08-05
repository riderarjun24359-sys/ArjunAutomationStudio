# Sprint 6 — Technical Architecture

**Status:** Complete (technical architecture documentation only)  
**Observation / context date:** 2026-08-05  
**Workspace role:** Vendor-neutral technical architecture that can realize the Sprint 5 product OS for Arjun Automation Studio—layers, responsibilities, boundaries, flows, and quality attributes only.

## What this sprint is

- A **complete technical architecture** for one integrated creative work automation operating system.
- Mapping from Sprint 5 Core Product Modules (**M0–M13**) to technical layers and components.
- Definitions of presentation logic, domain/backend concerns, workspace engine, media processing, storage tiers, search, collaboration, permissions, plugins/extensions, integrations, events, data domains, scalability, deployment topology, security, performance, observability, testing, and future expansion—all at architecture level.
- Explicit system layers overview and labeled assumptions / open decisions.

## What this sprint is not

- Not product/application code, scaffolding, or package installs.
- Not UI design, wireframes, screens, or visual design systems.
- Not concrete API design (no endpoint lists, OpenAPI, RPC contracts).
- Not database schemas (no tables, columns, SQL, ORM models).
- Not package or framework selection (vendor-neutral pattern language only).
- Not a shipping roadmap or implementation backlog.

## How to read

1. [METHOD.md](./METHOD.md) — how Sprints 1–5 informed technical architecture  
2. [SYSTEM_LAYERS.md](./SYSTEM_LAYERS.md) — technical system layers overview  
3. [MODULES_TO_TECH_MAP.md](./MODULES_TO_TECH_MAP.md) — M0–M13 → technical components  
4. Definitions **01–20** as needed for depth  
5. [QUALITY_ATTRIBUTES.md](./QUALITY_ATTRIBUTES.md) — cross-cutting NFR summary  
6. [ASSUMPTIONS_AND_OPEN_DECISIONS.md](./ASSUMPTIONS_AND_OPEN_DECISIONS.md)

## Required definitions index

| # | Definition | Document |
|---|------------|----------|
| 1 | Overall system architecture | [01_OVERALL_SYSTEM_ARCHITECTURE.md](./01_OVERALL_SYSTEM_ARCHITECTURE.md) |
| 2 | Frontend architecture | [02_FRONTEND_ARCHITECTURE.md](./02_FRONTEND_ARCHITECTURE.md) |
| 3 | Backend architecture | [03_BACKEND_ARCHITECTURE.md](./03_BACKEND_ARCHITECTURE.md) |
| 4 | Workspace engine | [04_WORKSPACE_ENGINE.md](./04_WORKSPACE_ENGINE.md) |
| 5 | Media processing architecture | [05_MEDIA_PROCESSING_ARCHITECTURE.md](./05_MEDIA_PROCESSING_ARCHITECTURE.md) |
| 6 | Storage architecture | [06_STORAGE_ARCHITECTURE.md](./06_STORAGE_ARCHITECTURE.md) |
| 7 | Search architecture | [07_SEARCH_ARCHITECTURE.md](./07_SEARCH_ARCHITECTURE.md) |
| 8 | Collaboration architecture | [08_COLLABORATION_ARCHITECTURE.md](./08_COLLABORATION_ARCHITECTURE.md) |
| 9 | Permissions architecture | [09_PERMISSIONS_ARCHITECTURE.md](./09_PERMISSIONS_ARCHITECTURE.md) |
| 10 | Plugin / Extension architecture | [10_PLUGIN_EXTENSION_ARCHITECTURE.md](./10_PLUGIN_EXTENSION_ARCHITECTURE.md) |
| 11 | Integration architecture | [11_INTEGRATION_ARCHITECTURE.md](./11_INTEGRATION_ARCHITECTURE.md) |
| 12 | Event architecture | [12_EVENT_ARCHITECTURE.md](./12_EVENT_ARCHITECTURE.md) |
| 13 | Data architecture | [13_DATA_ARCHITECTURE.md](./13_DATA_ARCHITECTURE.md) |
| 14 | Scalability architecture | [14_SCALABILITY_ARCHITECTURE.md](./14_SCALABILITY_ARCHITECTURE.md) |
| 15 | Deployment architecture | [15_DEPLOYMENT_ARCHITECTURE.md](./15_DEPLOYMENT_ARCHITECTURE.md) |
| 16 | Security architecture | [16_SECURITY_ARCHITECTURE.md](./16_SECURITY_ARCHITECTURE.md) |
| 17 | Performance architecture | [17_PERFORMANCE_ARCHITECTURE.md](./17_PERFORMANCE_ARCHITECTURE.md) |
| 18 | Observability architecture | [18_OBSERVABILITY_ARCHITECTURE.md](./18_OBSERVABILITY_ARCHITECTURE.md) |
| 19 | Testing architecture | [19_TESTING_ARCHITECTURE.md](./19_TESTING_ARCHITECTURE.md) |
| 20 | Future expansion architecture | [20_FUTURE_EXPANSION_ARCHITECTURE.md](./20_FUTURE_EXPANSION_ARCHITECTURE.md) |

## Supporting synthesis

| Document | Role |
|----------|------|
| [SYSTEM_LAYERS.md](./SYSTEM_LAYERS.md) | Clear technical layer stack |
| [MODULES_TO_TECH_MAP.md](./MODULES_TO_TECH_MAP.md) | Sprint 5 modules → tech components |
| [QUALITY_ATTRIBUTES.md](./QUALITY_ATTRIBUTES.md) | Cross-cutting quality attributes |
| [ASSUMPTIONS_AND_OPEN_DECISIONS.md](./ASSUMPTIONS_AND_OPEN_DECISIONS.md) | Labeled assumptions and open tech decisions |

## Relationship to prior work

| Source | Role in Sprint 6 |
|--------|------------------|
| `docs/` + `standards/` (Sprint 1 foundation) | Mission, principles (P1–P7, E1–E6), scope, personas |
| [Sprint 2](../../research/SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/) | Industry patterns: heavy media, review attachment, suite vs niche, agent sprawl |
| [Sprint 3](../../research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/) | P0/P1 heat: SSOT, assets, externals, burnout, cost, performance, a11y |
| [Sprint 4](../SPRINT_4_SOLUTION_ARCHITECTURE/) | Capability/solution dependencies; media, collaboration, governance implications |
| [Sprint 5](../SPRINT_5_PRODUCT_ARCHITECTURE/) | Product OS modules M0–M13, workspace model, boundaries, extensibility |
| Sprint 6 (this) | Technical architecture realizing the product OS |

## Design stance (non-negotiable for this sprint)

Arjun Automation Studio is **one technical platform** realizing one product OS. Technical components share tenancy, ownership, policy, truth identity, and event semantics. Disconnected “services-as-products” violate this sprint’s architecture rule.
