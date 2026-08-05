# 16 — Publishing Integrations

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E4

## Purpose within the one Studio OS

Architectural integration model for **outbound publish and handoff** to channels, clients, and distribution peers—via Extension Fabric brokers—so shipping does not default to ad-hoc uploads that bypass Ship System acceptance and rights checks.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Publish multi-platform variants with intent records |
| Freelancers | Deliver to client-designated endpoints only |
| Agencies | Client delivery channels under isolation |
| Enterprise | Brand/channel allowlists; gated publish |
| Partners | Channel/distribution/transfer peers |

## Core objects & relationships (conceptual)

- **Publish target** — declared peer destination with owner & risk class  
- **Publish intent** — bound to accepted delivery package / pin  
- **Egress authorization** — Permissions + Boundary + license checks  
- **Package ref** — M7 delivery artifact identity  
- **Result receipt** — peer acknowledgment mapped to OS events (non-SSOT for peer analytics)  
- **Integration declaration** — SOL-GOV-03 fields (owner, purpose, data classes, reversibility)

## Lifecycle / workflows

```
Declare publish peer (Integration Broker pattern)
  → Policy allowlist (esp. enterprise)
  → Produce → review → delivery QC → acceptance (M7)
  → Create publish intent against accepted package
  → Rights/license/brand/a11y gates verify
  → Brokered egress
  → Record result + audit; cost/capacity signals
  → Failure isolated; dead-letter inspectable
```

## Trust, licensing, and rights touchpoints

- Pre-release content cannot use unrestricted public publish paths (M8).  
- Embedded stock/audio/font entitlements must permit destination use.  
- Least data necessary egress.  
- Destination platform ToS/analytics remain external (creator boundary ops ≠ algorithm hacking).

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M7 | Primary — acceptance before publish intent |
| M13 | Brokered peers |
| M5/M1 | Variant pins as publish sources |
| M8 | Protection & destination constraints |
| M11 | Channel allowlists & portfolio of publish automations |
| M10 | Transfer/publish automation cost |
| M12 | A11y gates before certain publishes |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Intent, package integrity, policy, audit, receipts | Destination platforms themselves |
| Broker health & sync | Payment for paid distribution services |

**Explicit non-goals:** API specs, webhook catalogs, SDK picks, channel UI design.

## Assumptions & open decisions

- A-E10; Sprint 6 conflict/sync patterns apply.  
- Which channels are first-wave peers is OD-E01-adjacent.

## How it reduces need to leave the Studio

Publish becomes a governed continuation of Ship—not a separate unmanaged upload ritual that loses QC, rights, and ownership context.
