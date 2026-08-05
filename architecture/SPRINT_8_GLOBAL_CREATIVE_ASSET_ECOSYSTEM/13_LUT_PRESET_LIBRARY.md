# 13 — LUT & Preset Library

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E2f

## Purpose within the one Studio OS

Catalog of color LUTs, look presets, and related grade/look packs with apply lineage—so looks are governed resources rather than anonymous files passed in chat.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Consistent channel looks across variants |
| Freelancers | Entitled looks; cannot leak client LUTs |
| Agencies | Per-client look libraries |
| Enterprise | Brand look / finishing standards |
| Partners | Colorists / preset vendors |

## Core objects & relationships (conceptual)

- **Look pack** — LUT/preset set with version  
- **Apply record** — which version applied to which work version  
- **Transform lineage** — master → looked derivative  
- **Entitlement** — use/redistribute  
- **Compatibility note** — conceptual colorspace/intent metadata (no tech format mandate)

## Lifecycle / workflows

```
Publish look pack
  → Rights + moderation
  → Entitle to space/brand
  → Apply creates lineage-linked derivative / working state
  → Review color intent
  → Variants inherit or re-declare look policy
  → Archive retains which look version was approved
```

## Trust, licensing, and rights touchpoints

- Client LUT exclusivity common in film/agency contexts.  
- Marketplace looks vs private brand looks separation.  
- Offboard revokes export of exclusive packs.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M5 | Findability & variant continuum |
| M1 | Apply is not silent overwrite of publish pins |
| M11 | Brand look standards |
| M6 | Heavy grade media movement when relevant |
| M7 | Delivery of correctly looked masters |
| M8 | Pre-release look protection |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Catalog, entitle, apply lineage | NLE/grade tool application peers |
| Brand exclusivity policy | Payment |

## Assumptions & open decisions

- Compatibility metadata is declarative, not a selected file-format standard in this sprint.  
- Human QC remains required for final looks (SOL-AST-02 spirit).

## How it reduces need to leave the Studio

Looks are selected and traced inside production truth—reducing “which LUT was on the approved cut?” ambiguity.
