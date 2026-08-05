# 03 — Plugin Marketplace

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E1c

## Purpose within the one Studio OS

Governed discovery and enablement surface for **automation packages** (Sprint 5 Extension Fabric / Sprint 6 Plugin Runtime)—replacing unmanaged script bazaars with owned, risk-classed, portfolio-visible plugins.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Enable curated low-risk packs |
| Freelancers | Use only space-allowed plugins |
| Agencies | Enable per-client policy; publish agency packs |
| Enterprise | CoE approve, portfolio, suspend |
| Partners | Publish packs with owners & declarations |

## Core objects & relationships (conceptual)

- **Plugin listing** ↔ **Plugin package declaration** (inputs/outputs/scopes/risk)  
- **Portfolio record** (M11) — human owner mandatory  
- **Enablement binding** — workspace allowlist + runtime state (Declared/Enabled/Suspended/Retired)  
- **Usage meter** → M10  
- **Supply-chain trust attestation** (conceptual signing/risk—open depth per Sprint 6)

## Lifecycle / workflows

```
Partner/author submits package declaration
  → Moderation + risk classification
  → Listing published (policy-scoped)
  → Org/space enablement approval (progressive)
  → Runtime bind owner/scopes
  → Invoke under policy → emit OS events
  → Suspend/retire on risk; history retained
```

## Trust, licensing, and rights touchpoints

- High-risk packs require elevated approval (touches egress, deletes, multi-step autonomy).  
- License may separate runtime use from redistribution of package source.  
- Plugins cannot mint parallel object identity families.  
- Denied-by-default: cross-tenant reads, silent publish, permanent external grants, disabling audit.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M13 | Primary home — marketplace is distribution facet of Extension Fabric |
| M11 | Portfolio ownership, enablement policy |
| M10 | Cost/usage attribution |
| M0 | Ownership & space allowlists |
| M3 | Approval routing for high-risk enablement |
| M5/M7 | Variant/QC packs as common plugin classes |
| M8 | External cannot enable org-wide plugins |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Listing, risk, enable, audit, meters | Optional partner build CI (peer) |
| Runtime policy enforcement | Payment for paid plugins |

**Not:** marketplace UX, SDK marketing, API catalogs (explicitly out).

## Assumptions & open decisions

- A-E05; Sprint 6 open decisions on isolation technology remain open.  
- OD-E02 revenue bands for plugins; OD-E08 adjacency when plugins call AI resources.

## How it reduces need to leave the Studio

Automation packs are found, trusted, enabled, and observed inside the same OS that runs production—no shadow agents in docs/PM tools (Sprint 3/5 theme).
