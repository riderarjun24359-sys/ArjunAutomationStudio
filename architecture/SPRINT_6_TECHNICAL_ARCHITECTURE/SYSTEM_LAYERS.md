# System Layers

**Sprint:** 6  
**Date:** 2026-08-05

## Purpose

Define the **technical system layers** of Arjun Automation Studio. These layers realize Sprint 5’s product OS (product layers L0–L4 / modules M0–M13). They are architectural planes—not deployment units and not product SKUs.

## Relationship to Sprint 5 product layers

| Sprint 5 product layer | Primary technical realization |
|------------------------|-------------------------------|
| L0 Kernel | TL2 Kernel & Cross-Cutting + TL3 Workspace Engine |
| L1 Truth | TL4 Domain Services (truth/handoff) + TL1 metadata/audit planes |
| L2 Continuum | TL4 asset/logistics/ship + TL3 Media Processing + TL1 object/media planes |
| L3 Orchestration | TL4 decision/commercial/capacity/cost/boundary + TL3 Events + Collaboration |
| L4 Control & Quality | TL4 control/a11y + TL3 Extension Fabric + TL2 Policy/Permissions |

## Technical layer stack

```
┌──────────────────────────────────────────────────────────────────┐
│ TL6  Presentation Logic                                          │
│      Client shells · context projection · progressive IA logic   │
│      (NOT UI visual design; NOT framework choice)                │
├──────────────────────────────────────────────────────────────────┤
│ TL5  Interaction & Collaboration Plane                           │
│      Work-object collaboration · review participation · presence │
│      notification intent · external pocket sessions              │
├──────────────────────────────────────────────────────────────────┤
│ TL4  Domain Capability Services                                  │
│      Realizations of M1–M12 as logical domain services           │
│      (truth, handoff, decision, commercial, assets, logistics,   │
│       ship, boundary, capacity, cost, control, inclusive quality)│
├──────────────────────────────────────────────────────────────────┤
│ TL3  Platform Engines                                            │
│      Workspace Engine · Media Processing · Search · Event Bus    │
│      Plugin/Extension Runtime · Integration Brokers              │
├──────────────────────────────────────────────────────────────────┤
│ TL2  Studio Kernel & Cross-Cutting Controls                      │
│      Identity/ownership · Tenancy · Permissions · Policy         │
│      Security controls · Observability hooks · Audit spine       │
│      (= product M0 + shared enforcement for all modules)         │
├──────────────────────────────────────────────────────────────────┤
│ TL1  Logical Persistence & Storage Planes                        │
│      Metadata plane · Object/media plane · Index plane           │
│      Audit/evidence plane · Federated record references          │
│      (tiers/responsibilities ONLY — NOT schemas)                 │
├──────────────────────────────────────────────────────────────────┤
│ TL0  Logical Infrastructure Topology                             │
│      Environments · trust zones · compute pools · edge/local     │
│      (topology patterns — NOT vendor lock-in requirements)       │
└──────────────────────────────────────────────────────────────────┘
         ▲ external peers (craft tools, DAMs, IdP, finance, compute)
         │ via Integration Brokers + Extension Fabric (TL3)
```

## Layer responsibilities (summary)

### TL6 — Presentation Logic

Projects workspace context, progressive complexity, and work-object surfaces into client shells. Owns client-side state boundaries and offline/degraded interaction *concepts*. Does **not** own domain truth.

**Maps to:** All modules via context; especially navigation/workspace concepts from Sprint 5.

### TL5 — Interaction & Collaboration Plane

Orchestrates human collaboration around work objects: review participation, decision signals, presence/intent, notifications as *intent delivery*, external pocket sessions. Chat is secondary; work-object truth remains in TL4/TL2.

**Maps to:** M3, M4, M8, M9 (collaboration behaviors); Sprint 5 Collaboration Model.

### TL4 — Domain Capability Services

Logical services that host product module behaviors (M1–M12). Each service depends on kernel context and emits/consumes platform events. Services share object identity families; none introduce private competing SSOTs.

**Maps to:** M1–M12 directly.

### TL3 — Platform Engines

Reusable engines that multiple domain services share:

| Engine | Primary consumers |
|--------|-------------------|
| Workspace Engine | All modules; M0 |
| Media Processing | M5, M6, M7, M12 |
| Search | M5, M1, M11, findability across OS |
| Event Bus / Orchestration | Cross-cutting; capacity/cost signals |
| Plugin/Extension Runtime | M13; governed automations |
| Integration Brokers | M13, M11, federation peers |

### TL2 — Studio Kernel & Cross-Cutting Controls

The technical heart of **M0**: tenancy, ownership, membership/roles, policy inheritance hooks, permissions enforcement points, security controls, audit spine, observability correlation. Every higher layer must resolve against TL2 context.

### TL1 — Logical Persistence & Storage Planes

Separates *kinds* of durability: metadata/state, binary/object media, search indexes, audit/evidence, and federated external references. Federation assumed (Sprint 4/5)—AAS is not required to monopolize bytes.

### TL0 — Logical Infrastructure Topology

Environments (dev/test/stage/prod conceptual), trust zones, compute pools for interactive vs heavy media, optional edge/local acceleration for production logistics. Vendor choice is an **open decision**.

## Cross-layer invariants

1. **One tenancy context** flows TL6→TL0 for every meaningful operation.  
2. **Truth identity** for versions/pins is owned in domain+kernel, never reinvented in presentation or integrations.  
3. **Policy and permissions** are enforced at TL2 boundaries; engines and brokers are not escape hatches.  
4. **Events** are the preferred coupling for async cross-module signals (capacity, cost, QC, access expiry).  
5. **Extensions** enter only through TL3 Fabric/Brokers under TL2 policy.  
6. **Progressive complexity:** enterprise planes (portfolio, brand gates, deep audit) may be inactive for creators without forking layers.

## Anti-patterns

- One microservice = one product SKU  
- Presentation layer as second SSOT  
- Integration adapters writing bypassing kernel tenancy  
- Media plane as unmanaged file dump without registration  
- Separate “creator stack” vs “enterprise stack” codebases  

## See also

- [01_OVERALL_SYSTEM_ARCHITECTURE.md](./01_OVERALL_SYSTEM_ARCHITECTURE.md)  
- [MODULES_TO_TECH_MAP.md](./MODULES_TO_TECH_MAP.md)  
- Sprint 5 [INTEGRATED_OS_MODEL.md](../SPRINT_5_PRODUCT_ARCHITECTURE/INTEGRATED_OS_MODEL.md)
