# Modules → Technical Components Map

**Sprint:** 6  
**Date:** 2026-08-05

## Purpose

Map Sprint 5 Core Product Modules (**M0–M13**) to technical layers and components defined in this sprint. Mapping is architectural ownership—not a backlog or deployment topology mandate.

## Summary matrix

| Module | Primary tech home | Supporting planes/engines |
|--------|-------------------|---------------------------|
| **M0** Studio Kernel | TL2 Kernel | TL3 Workspace Engine; TL1 metadata/audit |
| **M1** Work Truth System | TL4 Truth Service | TL1 metadata; TL3 Events; Search |
| **M2** Handoff Integrity | TL4 Handoff Service | TL1 metadata/object refs; Events |
| **M3** Decision System | TL4 Decision Service | TL5 Collaboration; Events; Permissions |
| **M4** Commercial Boundaries | TL4 Commercial Service | Events; TL2 Policy hooks |
| **M5** Asset Continuum | TL4 Asset Service | Search; Media; Storage object plane |
| **M6** Production Logistics | TL4 Logistics Service | Media Processing; Storage; Events |
| **M7** Ship System | TL4 Ship/Delivery Service | Media; Events; Inclusive Quality hooks |
| **M8** Collaboration Boundary | TL4 Boundary Service | TL2 Permissions/Security; TL5 sessions |
| **M9** Human Sustainability Ops | TL4 Capacity Service | Events (wait/WIP signals); Observability |
| **M10** Cost Transparency | TL4 Cost Attribution Service | Events; Integration usage meters |
| **M11** Control Plane | TL4 Control/Governance Service | Policy; Extension portfolio; Audit |
| **M12** Inclusive Quality | TL4 Inclusive Quality Service | Decision/Ship hooks; Media QC facets |
| **M13** Extension Fabric | TL3 Plugin Runtime + Integration Brokers | TL2 Policy; M11 portfolio |

## Detailed mapping

### M0 — Studio Kernel → TL2 + Workspace Engine

| Concern | Technical component |
|---------|---------------------|
| Tenancy / nested workspaces | Workspace Engine (context graph, inheritance) |
| Ownership model | Kernel ownership registry (conceptual) |
| Membership & roles | Permissions Architecture (role slots) |
| Project lifecycle spine | Workspace Engine + domain project state |
| Policy inheritance hooks | Policy engine (TL2) |
| Session context stack | Presentation Logic (projection) + Workspace Engine |

### M1 — Work Truth System → TL4 Truth Service

| Concern | Technical component |
|---------|---------------------|
| Version identity | Truth domain + metadata plane |
| Publish pins | Truth domain; event: published |
| Consume integrity | Truth domain checks; Integration federation refs |

### M2 — Handoff Integrity → TL4 Handoff Service

| Concern | Technical component |
|---------|---------------------|
| Design–build packages | Handoff domain; object/media references |
| Dependency/catalog integrity | Handoff domain + Search/findability adjacency |

### M3 — Decision System → TL4 Decision + TL5 Collaboration

| Concern | Technical component |
|---------|---------------------|
| Review cycles | Decision domain |
| Multi-stakeholder routing | Decision domain + Permissions |
| Work-object attachment | Collaboration plane binds to version IDs |

### M4 — Commercial Boundaries → TL4 Commercial Service

| Concern | Technical component |
|---------|---------------------|
| Round/milestone binding | Commercial domain state machine (conceptual) |
| Signals to delivery/review | Event Architecture |

### M5 — Asset Continuum → TL4 Asset + Search + Media

| Concern | Technical component |
|---------|---------------------|
| Findability / registration | Asset domain + Search Architecture |
| Variant orchestration | Asset domain + Plugin Runtime (governed packs) |
| Lineage | Data Architecture (asset/variant family) |

### M6 — Production Logistics → TL4 Logistics + Media Processing

| Concern | Technical component |
|---------|---------------------|
| Large media movement | Media Processing + Storage object plane |
| Cross-vendor sync | Logistics + Integration Brokers + Truth pins |
| Performance discipline | Performance Architecture + Logistics policies |

### M7 — Ship System → TL4 Ship Service

| Concern | Technical component |
|---------|---------------------|
| Delivery packages / acceptance | Ship domain |
| Format-spec QC | Ship + Media Processing QC facets + M12 hooks |

### M8 — Collaboration Boundary → TL4 Boundary + Security/Permissions

| Concern | Technical component |
|---------|---------------------|
| Time-bound grants | Boundary domain + Permissions + Security |
| Pre-release protection | Security Architecture + Storage access controls |
| Offboarding | Boundary lifecycle + audit |

### M9 — Human Sustainability Ops → TL4 Capacity Service

| Concern | Technical component |
|---------|---------------------|
| WIP/wait orchestration | Capacity domain consuming Events |
| Creator cadence ops | Capacity domain; Integration digests **(Assumption)** |

### M10 — Cost Transparency → TL4 Cost Service

| Concern | Technical component |
|---------|---------------------|
| Usage attribution | Cost domain + Integration meters + Events |
| Workspace roll-up | Workspace Engine attribution keys |

### M11 — Control Plane → TL4 Control + Policy + Audit

| Concern | Technical component |
|---------|---------------------|
| Brand compliance gates | Control domain + Decision/Ship hooks |
| Automation portfolio | Control domain + Extension Fabric inventory |
| Integration boundary management | Integration Architecture under Control policy |

### M12 — Inclusive Quality → TL4 Inclusive Quality Service

| Concern | Technical component |
|---------|---------------------|
| A11y ownership & checks | Inclusive Quality domain |
| Embed in review/delivery | Decision + Ship integration points |

### M13 — Extension Fabric → TL3 Plugin Runtime + Brokers

| Concern | Technical component |
|---------|---------------------|
| Governed automation packages | Plugin / Extension Architecture |
| Declared peer systems | Integration Architecture |
| Portfolio visibility | M11 Control Plane |

## Shared technical components (not module-private)

These must remain **platform-shared**, not duplicated per module:

- Workspace Engine  
- Event Bus  
- Permissions / Policy / Security controls  
- Search indexes (logical)  
- Observability correlation  
- Audit/evidence plane  

## Coverage check

| Sprint 5 module | Mapped in Sprint 6 |
|-----------------|--------------------|
| M0–M13 | All mapped above |
| Workspace architecture | Workspace Engine + TL2 |
| Extensibility model | Plugin + Integration architectures |
| Product boundaries | Reflected in Integration and Future Expansion |

## Anti-patterns

- Mapping each module to an isolated deployable product  
- Giving M5 a private identity model separate from M1  
- Implementing M13 as unmanaged script execution outside policy  
