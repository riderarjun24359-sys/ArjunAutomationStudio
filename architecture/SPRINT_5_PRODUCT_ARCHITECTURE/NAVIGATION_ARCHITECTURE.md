# Navigation Architecture

**Sprint:** 5 — Definition (5)  
**Date:** 2026-08-05

## Purpose

Define the **conceptual information architecture**—how spaces and concerns relate—so the OS feels navigable as one system. This is **not** menus, sidebars, wireframes, or screen mock descriptions.

## Principle

Users navigate **relationships among work objects and contexts**, not among disconnected apps. Every destination is a facet of the same OS, reachable from shared truth (version IDs, ownership, state).

## Primary conceptual regions

These regions are IA nodes, not UI tabs:

| Region | What lives here | Pillar / module affinity |
|--------|-----------------|--------------------------|
| **Home of work** | Active projects, waits, owned decisions, capacity signals | Studio Kernel; Human Sustainability Ops |
| **Truth** | Versions, publish pins, handoff packages, dependency integrity | Work Truth System |
| **Decisions** | Review cycles, multi-stakeholder routes, commercial round state | Decision System |
| **Assets & variants** | Findability, masters, channel variants, lineage | Asset Continuum |
| **Logistics** | Media movement, dailies priority, vendor sync, performance discipline | Production Logistics |
| **Ship** | Delivery packages, format-spec QC, acceptance | Ship System |
| **Boundaries** | External access, pre-release protection, offboarding | Collaboration Boundary |
| **Control** | Brand, automation portfolio, integration boundaries, cost transparency | Control Plane |
| **Quality gates** | Accessibility ownership/checks; performance production discipline hooks | Inclusive Quality + Performance Discipline |

## How regions relate (conceptual graph)

```
Home of work
    │
    ├─▶ Decisions ──binds to──▶ Truth
    │       │                     │
    │       └────▶ Commercial round state
    │
    ├─▶ Assets & variants ──lineage──▶ Truth
    │         │
    │         └─▶ Ship ──QC──▶ Acceptance
    │
    ├─▶ Logistics ──pins──▶ Truth / vendor sync
    │
    ├─▶ Boundaries (attach to any shared object)
    │
    └─▶ Control (policies & portfolio span all of the above)
              │
              └─▶ Quality gates (apply at review + ship)
```

## Orientation by persona (conceptual, not UI)

| Persona | Default orientation | Still one OS |
|---------|---------------------|--------------|
| Builder | Home of work → Truth → Decisions / Assets | May open Control only when needed (progressive complexity) |
| Operator | Home waits + Logistics + Ship + Truth integrity | Same regions; different job focus |
| Governor | Control → portfolio, brand, cost, boundaries | Drill into project Truth/Decisions for audit |
| External | Boundary-limited pocket into Decisions / Ship / selected Assets | No parallel “external product” |

## Cross-links that prevent tool fragmentation

Mandatory conceptual links (from Sprint 4 dependencies):

1. **Review always binds to version identity** (SOL-VER-01 ← SOL-REV-*).  
2. **Delivery always cites the published/accepted pin**, not an email attachment as system of truth.  
3. **Variants declare lineage to masters** (SOL-AST-02 ← SOL-AST-01 / VER).  
4. **External shares expire and offboard** into Boundaries, visible from Control.  
5. **Cost and capacity overlay Home of work**; they do not invent a separate finance/product island.

## Navigation anti-patterns (rejected)

- Separate “apps” for review, DAM, delivery, and governance with no shared object identity  
- Navigation trees that bury ownership and state  
- IA that forces enterprise ceremony on solo creators on day one (violates progressive complexity)

## Explicit non-deliverables of this document

No menu trees, no wireframes, no component specs, no URL maps.
