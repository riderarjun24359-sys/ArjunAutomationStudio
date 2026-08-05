# 17 — Asset Licensing Model

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E5a

## Purpose within the one Studio OS

Define the **enterprise-grade, creator-fair conceptual licensing architecture** that all marketplaces and libraries mint entitlements from—so rights are first-class OS objects, not PDF footnotes lost at download time.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | License-in for use; license-out when selling |
| Freelancers | Consume engagement-scoped entitlements |
| Agencies | Manage multi-client entitlement isolation |
| Enterprise | Volume/enterprise terms; compliance evidence |
| Partners | Declare rights; honor takedowns |

## Core objects & relationships (conceptual)

- **License class** — normalized taxonomy (examples of classes, not legal advice): personal/channel, commercial, editorial, extended/multi-seat, exclusive, enterprise pool  
- **Entitlement** — instance of rights bound to principal + tenancy + time + use limits  
- **Use constraints** — territory, duration, channels, modification, redistribution, attribution  
- **Evidence record** — what was granted when (audit plane)  
- **Revocation / takedown policy ref** — how existing uses are treated  
- **Derivative policy** — AI-assisted and variant derivatives inheritance rules

## Lifecycle / workflows

```
Listing declares license class + constraints
  → Acquire/grant mints entitlement
  → Production actions check entitlement
  → Publish/ship re-validates destination compatibility
  → Renewal / expiry / revocation events
  → Audit export for compliance
```

## Trust, licensing, and rights touchpoints

- **Creator-fair:** clear grant scope; no hidden viral relicensing of seller IP.  
- **Enterprise-grade:** pool entitlements, auditability, allowlists.  
- Fonts/audio/stock may map subclasses into the same entitlement mechanism.  
- Cross-client agency reuse requires new entitlement or explicit org license.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M0 | Entitlement binding to spaces/principals |
| M5 | Rights metadata on assets |
| M7 | Delivery rights evidence |
| M8 | External cannot exceed grant |
| M11 | Compliance policy overlays |
| M10 | Paid license spend attribution |
| M1 | Published consume only if entitled |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Entitlement objects, checks, audit | Court/legal interpretation SoR |
| Normalized classes | Full jurisdiction statute engines |
| Partner rights feeds | Payment for licenses |

## Assumptions & open decisions

- A-E06, A-E07; OD-E03 localization depth.  
- This document is **architecture**, not legal counsel.

## How it reduces need to leave the Studio

Rights travel with work inside the OS—teams do not re-discover license PDFs in email when shipping or getting audited.
