# 11 — Font Library

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E2d

## Purpose within the one Studio OS

Catalog of typefaces with **embedding, webfont, broadcast, and logo-use** rights classes—so font licensing does not force teams into unmanaged desktop installs that break handoff integrity.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | License fonts for channel branding |
| Freelancers | Use entitled fonts; cannot exfiltrate org fonts |
| Agencies | Per-client font entitlements |
| Enterprise | Corporate font contracts; brand kit binding |
| Partners | Foundries / font distributors |

## Core objects & relationships (conceptual)

- **Font family listing** — styles/weights as sub-objects  
- **Use-class entitlement** — desktop preview vs embed vs broadcast vs trademark logo use  
- **Brand kit link** — fonts referenced by Brand Asset Library  
- **Handoff dependency** — M2 catalog declares font deps  
- **Desktop/craft peer note** — craft tools remain peers for rendering

## Lifecycle / workflows

```
Foundry lists family + use classes
  → Entitle to org/space
  → Bind to brand kit / templates
  → Production references font entitlement
  → Handoff packages declare font deps
  → Delivery checks embed rights vs channel
```

## Trust, licensing, and rights touchpoints

- Font EULAs are famously restrictive; entitlement classes must be explicit.  
- “We have the file” ≠ “we have the right.”  
- Offboarding revokes entitlement to install/export.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M5 | Font assets as governed resources |
| M2 | Dependency catalog integrity |
| M11/Brand Library | Corporate type systems |
| M7 | Embed-rights-aware packaging |
| M8 | Freelancer font access TTL |
| M13 | Foundry federation |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Rights catalog, entitlements, deps | Foundry license legal SoR |
| Policy checks | OS-level font rasterization tech (no pick) |

## Assumptions & open decisions

- A-E06 normalized classes sufficient for product architecture.  
- Craft-tool font sync mechanism is Extension Fabric adjacency, not specified here.

## How it reduces need to leave the Studio

Teams select and prove font rights in-OS, reducing broken handoffs and accidental unlicensed embeds.
