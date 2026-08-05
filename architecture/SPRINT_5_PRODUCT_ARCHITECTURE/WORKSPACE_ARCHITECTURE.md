# Workspace Architecture

**Sprint:** 5 — Definition (4)  
**Date:** 2026-08-05

## Purpose

Define the **conceptual model of workspaces and contexts** in the AAS OS. This is not a UI layout, windowing model, or screen inventory.

## Core idea

A **workspace** is a governed boundary of work, people, assets, automations, and decisions that share a single ownership and tenancy context. Users move between contexts; the OS remains one platform.

## Workspace kinds (conceptual)

| Workspace kind | Typical use | Grounding |
|----------------|-------------|-----------|
| **Organization workspace** | Enterprise/agency/team tenancy root; policies, portfolio, brand, integrations | EN governance; SOL-GOV-* |
| **Client / brand space** | Isolation for agency multi-client work; contamination prevention | CA-P0-1 asset contamination |
| **Project / production space** | Show, campaign, engagement, shoot—time-bounded work unit | Project lifecycle; Sprint 4 workflows A–C |
| **Creator channel space** | Ongoing publishing cadence for creators/YouTubers | Workflow D; SOL-CAP-02 |
| **External collaboration pocket** | Time-bound, least-privilege slice for freelancers/vendors/clients | SOL-EXT-01; XP-06 |
| **Automation portfolio space** | Inventory of automations/agents with owners and risk class | SOL-GOV-02; foundation CoE persona |

**(Assumption)** Multi-tenant agency and multi-brand enterprise realities require nested spaces (org → client/brand → project) rather than a flat single folder metaphor.

## Shared properties of every workspace

Aligned with foundation P2 (ownership) and Sprint 4 foundational dependencies:

1. **Owner(s)** — human accountability for the space and its critical automations  
2. **Membership & roles** — builder, operator, reviewer, external, governor (conceptual roles—not UI)  
3. **Policy inheritance** — brand, security, retention, accessibility expectations from parent  
4. **Truth binding** — versions, publish pins, and reviews resolve inside the space’s tenancy  
5. **Capacity & cost attribution** — work and spend can be attributed to the space (SOL-CAP-01, SOL-COST-01)  
6. **Lifecycle state** — active, paused, archived, offboarded (especially for external pockets)

## Context stack (how a user “is in” the OS)

Conceptually, a session occupies a stack:

```
Organization
  └─ Client/Brand (optional)
       └─ Project / Creator Channel
            └─ Active work object (version / review / delivery / automation run)
```

Operators and governors may also occupy **portfolio views** that span many projects without leaving the same OS (Control Plane).

## Relationships between workspaces

| Relationship | Meaning |
|--------------|---------|
| Parent → child | Policy and brand inheritance; roll-up for portfolio and cost |
| Peer isolation | Client spaces do not share editable masters by default (contamination rule) |
| Cross-space publish | Explicit publish-consume across departments/vendors (SOL-VER-02), never silent copy |
| External pocket attach | Externals see only attached objects for a bounded window (SOL-EXT-01) |
| Archive / offboard | Ends access and freezes truth for audit without deleting accountability |

## What a workspace is not

- Not a separate product SKU per workspace kind  
- Not a file-system replacement for all media storage (**Assumption:** federation with declared systems of record persists—Sprint 4)  
- Not a UI chrome specification  

## Integration with modules

Workspaces are the **placement substrate** for Core Product Modules: Decision System, Work Truth, Asset Continuum, etc. all resolve against the active workspace context. See [INTEGRATED_OS_MODEL.md](./INTEGRATED_OS_MODEL.md).
