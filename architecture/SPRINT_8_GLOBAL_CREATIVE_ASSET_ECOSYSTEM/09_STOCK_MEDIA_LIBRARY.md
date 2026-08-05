# 09 — Stock Media Library

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E2b

## Purpose within the one Studio OS

In-OS catalog of stock stills/video (and related visual stock) with rights entitlements flowing into Asset Continuum—minimizing leave-Studio stock shopping for common production needs.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | License & use in channel work |
| Freelancers | Use entitled stock only |
| Agencies | Client-isolated stock pools |
| Enterprise | Allowlisted stock sources |
| Partners | Stock suppliers (federated or first-party catalog) |

## Core objects & relationships (conceptual)

- **Stock item** — catalog entry + preview refs  
- **License entitlement** — editorial vs commercial, territory, exclusivity flags (conceptual classes)  
- **Registration** — into M5 on use/acquire  
- **Collection / pack** — grouped listings  
- **Partner SoR ref** — optional byte federation

## Lifecycle / workflows

```
Partner sync / publish stock item
  → Rights metadata validated
  → Discover under policy
  → Entitle → register → produce → ship with license evidence
  → Takedown / exclusivity changes propagate per Licensing Model
```

## Trust, licensing, and rights touchpoints

- Editorial misuse controls; sensitive category moderation.  
- Delivery packages can require license evidence attach (M7 adjacency).  
- Model/property release attestations as metadata where applicable **(Assumption)**.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M5/M6 | Continuum + heavy media movement |
| M7 | Delivery rights evidence |
| M10 | License spend |
| M11 | Enterprise allowlists |
| M13 | Partner catalog brokers |
| M8 | External cannot export unrestricted stock pools |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Catalog, entitle, register, audit | Partner CDN/byte hosting |
| Policy filters | Payment settlement |

Related to Asset Marketplace (commerce) but focused on **ongoing library catalog UX of stock**, whether first-party or federated.

## Assumptions & open decisions

- A-E01, A-E15; G-E07 taxonomy mapping.  
- OD-E01 first-wave categories.

## How it reduces need to leave the Studio

Stock search → rights → project registration happens on the OS spine instead of browser → download → orphan file.
