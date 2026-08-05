# 01 — Asset Marketplace

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E1a

## Purpose within the one Studio OS

Provide a governed exchange where creative assets (stills, clips, packs, design components, etc.) can be discovered, rights-entitled, and ingested into the Asset Continuum—so participants rarely need a disconnected stock/store product for orchestration-adjacent acquisition.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Buy/license; optionally sell original packs |
| Freelancers | Consume only entitlements granted in engagement space |
| Agencies | Purchase for client spaces with isolation; resell agency packs where rights allow |
| Enterprise | Buy via allowlists; require compliance metadata |
| Partners | Supply catalogs; maintain rights declarations; remediate takedowns |

## Core objects & relationships (conceptual)

- **Listing** — marketable asset offer with owner, rights class, moderation state  
- **Entitlement** — space-bound license grant derived from Licensing Model  
- **Asset registration** — listing acquire → M5 registered candidate/working asset  
- **Lineage link** — marketplace origin retained for audit/attribution  
- **Partner catalog ref** — optional federation pointer (bytes may remain partner SoR)

## Lifecycle / workflows

```
Partner/creator publishes listing
  → Moderation & rights validation
  → Discover within policy scope
  → License / entitle to workspace
  → Register into Asset Continuum (M5)
  → Use in production → review → variant → ship
  → Revenue event (if paid) + audit evidence
```

Delist/takedown propagates: new entitlements stop; existing use follows license revocation policy **(Assumption A-E06/OD-E03)**.

## Trust, licensing, and rights touchpoints

- Every listing declares license class (see Area 17).  
- Enterprise may require additional indemnity/attestations.  
- Attribution and territory/use limits attach to entitlement.  
- Cross-client reuse in agencies requires explicit re-entitle or org policy.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M0 | Ownership of listings; workspace entitlement binding |
| M5 | Findability, registration, variants from acquired masters |
| M1 | Publish–consume integrity when assets become pins |
| M6 | Heavy media movement when packs are large |
| M7 | Licensed embeds validated in delivery packages |
| M8 | Freelancer access to entitled assets only |
| M10 | Spend attribution for licenses |
| M11 | Allowlists, brand constraints on usable listings |
| M13 | Partner catalog federation as declared peers |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Discover, entitle, register, lineage, audit | Partner byte hosting (optional federation) |
| Policy-scoped catalogs | Payment rail settlement |
| Takedown orchestration signals | Court/legal SoR |

## Assumptions & open decisions

- A-E01, A-E02, A-E04, A-E15; OD-E01, OD-E05.  
- Marketplace is not a second DAM identity system.

## How it reduces need to leave the Studio

Creators/teams acquire rights-cleared assets into the same continuum used for variants, review, and ship—without a separate store → download → re-upload tribal path.
