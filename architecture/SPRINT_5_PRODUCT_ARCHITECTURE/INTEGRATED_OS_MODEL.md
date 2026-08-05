# Integrated OS Model

**Sprint:** 5  
**Date:** 2026-08-05

## Purpose

Explain how vision, pillars, modules, workspaces, journeys, and workflows connect as **one system**—the anti-fragmentation narrative for Arjun Automation Studio.

## System statement

AAS is a **creative work automation operating system**: a single platform where ownership, truth, decisions, assets, logistics, delivery, boundaries, capacity, cost, and enterprise control share one conceptual object model and lifecycle spine.

## Layers (conceptual)

```
┌──────────────────────────────────────────────────────────────┐
│ L4  Control & Quality                                         │
│     Control Plane · Inclusive Quality · Extension Fabric      │
├──────────────────────────────────────────────────────────────┤
│ L3  Orchestration                                             │
│     Decision System · Commercial Boundaries                   │
│     Human Sustainability Ops · Cost Transparency              │
│     Collaboration Boundary                                    │
├──────────────────────────────────────────────────────────────┤
│ L2  Continuum                                                 │
│     Asset Continuum · Production Logistics · Ship System      │
├──────────────────────────────────────────────────────────────┤
│ L1  Truth                                                     │
│     Work Truth System · Handoff Integrity                     │
├──────────────────────────────────────────────────────────────┤
│ L0  Kernel                                                    │
│     Workspaces · Ownership · Project lifecycle · Roles        │
└──────────────────────────────────────────────────────────────┘
         ▲ craft tools / DAMs / finance / IdP / compute
         │   (external peers via Extension Fabric)
```

## Shared object model (conceptual)

All modules speak about the same kinds of things:

| Object family | Used by |
|---------------|---------|
| Workspace / project | Kernel, all modules |
| Work version / pin | Truth, Decision, Ship, Logistics, Handoff |
| Asset / variant lineage | Asset Continuum, Ship, Control (brand) |
| Decision / review cycle | Decision, Commercial, Inclusive Quality |
| External grant | Collaboration Boundary, Control |
| Automation instance | Control portfolio, Kernel ownership, Cost |
| Capacity / cost signal | Sustainability Ops, Cost Transparency |

No module introduces a private competing identity for these families.

## Runtime-of-work narrative (not software runtime)

1. Kernel places people in a workspace/project.  
2. Production registers work into Truth (and Logistics when heavy).  
3. Decision System binds judgments to versions; Commercial/Brand/A11y gates attach.  
4. Publish pins feed Asset variants and downstream consume.  
5. Ship System closes acceptance; Boundary manages outsiders.  
6. Sustainability and Cost observe waits and usage.  
7. Control Plane sees portfolio and policy across all projects.  
8. Extension Fabric lets external systems participate without splitting the OS.

## Journey stitching

| Journey | Path across layers |
|---------|--------------------|
| J1 Campaign ship | L0→L1→L3→L4→L2→L4(a11y) |
| J2 Agency freelancers | L0→L3(boundary+commercial+review)→L1→L2 |
| J3 Film/TV | L0→L2(logistics)→L3(boundary+review)→L1→L2(ship) |
| J4 Creator | L0→L3(capacity)→L2(variants)→L3(review+cost) |
| J5 Enterprise | L4↔L3 with drills into L1/L2 |

## Why this is not disconnected tools

| Fragmented industry pattern (Sprint 2/3) | OS integration |
|------------------------------------------|----------------|
| Review app ≠ DAM ≠ PM ≠ credit dashboards | Shared objects + IA regions |
| Agents sprawl in docs/PM tools | Portfolio in Control Plane |
| Email as handoff SSOT | Truth + Ship + Handoff Integrity |
| Creator vs enterprise product split | Progressive complexity on one kernel |

## Feedback loop (design ↔ operations)

Philosophy §5: design and operations are one system. Operational signals (waits, failed QC, cost overruns, stale access, burnout WIP) feed back into automation design and portfolio governance—closing the studio loop in the mission sense.

## Reading order for the model

1. [PRODUCT_VISION.md](./PRODUCT_VISION.md)  
2. [PRODUCT_PILLARS.md](./PRODUCT_PILLARS.md)  
3. [CORE_PRODUCT_MODULES.md](./CORE_PRODUCT_MODULES.md)  
4. This document  
5. Workflow/journey docs for specialization  
