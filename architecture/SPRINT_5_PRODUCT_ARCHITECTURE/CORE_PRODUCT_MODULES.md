# Core Product Modules

**Sprint:** 5  
**Date:** 2026-08-05

## Purpose

Define the **coherent module set of the AAS operating system**. Modules are subsystems of one platform—not separate products, SKUs, or disconnected tools.

## One-OS rule

If a module can be removed from the shared object model (ownership, version identity, workspace context, policy inheritance) and still “make sense” as a standalone app, the design has failed. Every module below resolves against the Studio Kernel.

## Module map

### M0 — Studio Kernel

**Role:** Shared substrate: identity/ownership model, workspace contexts, project lifecycle spine, membership roles, policy inheritance hooks.  
**Pillars served:** All  
**Sprint 4 dependency alignment:** Identity & ownership (foundational layer)  
**Not a backlog:** Kernel is architectural necessity, not a feature list.

### M1 — Work Truth System

**Role:** Single-source version truth and publish–consume integrity.  
**Solutions hosted:** SOL-VER-01, SOL-VER-02  
**Capability groups:** Version Truth & Publish  
**Pillar:** Work Truth & Integrity  

### M2 — Handoff Integrity

**Role:** Design–build handoff packages and dependency/catalog integrity.  
**Solutions hosted:** SOL-HAN-01, SOL-HAN-02  
**Capability groups:** Handoff & Integrity  
**Pillar:** Work Truth & Integrity  
**Note:** Same pillar as M1; separate module only to keep handoff concerns explicit—still one truth plane.

### M3 — Decision System

**Role:** Owned, timestamped review cycles and multi-stakeholder decision routing.  
**Solutions hosted:** SOL-REV-01, SOL-REV-02  
**Capability groups:** Review & Approval Orchestration  
**Pillar:** Decision Orchestration  

### M4 — Commercial Boundaries

**Role:** Bind revision rounds, delays, and milestones to workflow states.  
**Solutions hosted:** SOL-COM-01  
**Capability groups:** Commercial Scope Boundaries  
**Pillar:** Decision Orchestration (economic edge)  

### M5 — Asset Continuum

**Role:** Governed findability and multi-channel variant orchestration.  
**Solutions hosted:** SOL-AST-01, SOL-AST-02  
**Capability groups:** Asset Lifecycle & Variants  
**Pillar:** Asset-to-Delivery Continuum  

### M6 — Production Logistics

**Role:** Large media movement/dailies and cross-vendor post sync; includes performance-aware production discipline as logistics-adjacent practice.  
**Solutions hosted:** SOL-MED-01, SOL-MED-02, SOL-PERF-01  
**Capability groups:** Media Movement & Sync; Compute & Performance Discipline  
**Pillar:** Asset-to-Delivery Continuum + Enterprise Control & Inclusive Quality (perf facet)  

### M7 — Ship System

**Role:** Client delivery handoff and format-spec delivery QC; acceptance as done.  
**Solutions hosted:** SOL-DEL-01, SOL-DEL-02  
**Capability groups:** Delivery & Handoff Pipelines  
**Pillar:** Asset-to-Delivery Continuum  

### M8 — Collaboration Boundary

**Role:** Time-bound external access and pre-release content protection.  
**Solutions hosted:** SOL-EXT-01, SOL-EXT-02  
**Capability groups:** External Collaboration & Security  
**Pillar:** Trusted Collaboration Boundaries  

### M9 — Human Sustainability Ops

**Role:** Capacity-aware workload orchestration and creator cadence/boundary ops.  
**Solutions hosted:** SOL-CAP-01, SOL-CAP-02  
**Capability groups:** Capacity & Sustainability  
**Pillar:** Sustainable Human Operations  

### M10 — Cost Transparency

**Role:** Tool and AI credit cost visibility attributable to work units/spaces.  
**Solutions hosted:** SOL-COST-01  
**Capability groups:** Cost & Portfolio Transparency  
**Pillar:** Sustainable Human Operations  

### M11 — Control Plane

**Role:** Brand compliance at scale, governed automation portfolio, tool-integration boundary management.  
**Solutions hosted:** SOL-GOV-01, SOL-GOV-02, SOL-GOV-03  
**Capability groups:** Enterprise Governance & Brand  
**Pillar:** Enterprise Control & Inclusive Quality  

### M12 — Inclusive Quality

**Role:** Accessibility ownership and checks embedded in review and delivery.  
**Solutions hosted:** SOL-A11Y-01  
**Capability groups:** Accessibility & Inclusive Production  
**Pillar:** Enterprise Control & Inclusive Quality  

### M13 — Extension Fabric

**Role:** Architectural model for bounded integrations and governed automation packages.  
**Solutions hosted:** Primarily realizes SOL-GOV-03 patterns; enables others via adjacency  
**Capability groups:** Cross-cutting (esp. Enterprise Governance & Brand)  
**Pillar:** Enterprise Control & Inclusive Quality  
**See:** [EXTENSIBILITY_MODEL.md](./EXTENSIBILITY_MODEL.md)

## Module composition diagram

```
                 ┌──────────── Control Plane (M11) ────────────┐
                 │         Inclusive Quality (M12)             │
                 │         Extension Fabric (M13)              │
                 └──────────────────┬──────────────────────────┘
                                    │ policies / portfolio / gates
┌───────────────────────────────────┴───────────────────────────────────┐
│                         Studio Kernel (M0)                            │
│            workspaces · ownership · project spine · roles             │
└─┬─────────┬─────────┬──────────┬──────────┬──────────┬───────────────┘
  │         │         │          │          │          │
  ▼         ▼         ▼          ▼          ▼          ▼
 M1/M2    M3/M4      M5         M6         M7         M8
 Truth    Decision   Asset      Logistics  Ship       Collab
 &        System     Continuum             System     Boundary
 Handoff
  │         │         │          │          │          │
  └─────────┴────▶ signals to M9 Human Sustainability + M10 Cost ◀─────┘
```

## Coverage check

| Sprint 4 item | Module home |
|---------------|-------------|
| 13 capability groups | All mapped (see [SPRINT4_TO_MODULES_MAP.md](./SPRINT4_TO_MODULES_MAP.md)) |
| 23 solutions | All hosted in M1–M12 (GOV-03 also shapes M13) |

## Anti-patterns

- Shipping M3 as “AAS Review” and M5 as “AAS DAM” separate products  
- Kernel-less modules with private identity models  
- Extension Fabric as unmanaged plugin chaos  
