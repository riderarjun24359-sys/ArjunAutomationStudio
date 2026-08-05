# 11 — Integration Architecture

**Sprint:** 6 — Definition (11)  
**Date:** 2026-08-05

## Purpose

Define how AAS connects to **external peer systems** through bounded brokers—aligned with foundation P6 and Sprint 5 Extension Fabric—without API catalogs or vendor lock-in requirements.

## Thesis

Integrations are **declared peers with owners, purposes, data boundaries, and policy**, not unbounded glue. Truth identity remains in the OS; peers may remain systems of record for their native domains (DAM bytes, finance ledgers, IdP accounts).

## Integration Broker pattern (TL3)

```
External Peer
    ▲
    │ transport (unspecified)
    ▼
┌─ Integration Broker ─────────────────────────┐
│  Declaration · credentials vault hook        │
│  Mapping to OS object families               │
│  Policy & rate / abuse controls              │
│  Ingress event normalization                 │
│  Egress intent authorization                 │
│  Health / sync cursors · dead-letter         │
└──────────────────┬───────────────────────────┘
                   ▼
         Domain services / Event bus / Federation plane
```

## Peer categories & boundary rules

| Peer category | OS keeps | Peer keeps | Notes |
|---------------|----------|------------|-------|
| Craft tools | Work unit registration, pins | Authoring timelines/pixels | Adjacency only |
| DAM / storage SoR | Identity federation, policy, findability refs | Canonical bytes (often) | Multi-DAM reality |
| Review/media peers | Mapped decisions/events | Native review UX optional | Must not fork SSOT |
| Identity providers | Membership projection | Account master | Kernel federation |
| Finance | Milestone/commercial events | Payments/ERP | Out of platform |
| Compute/render farms | Job intents + results refs | Farm scheduling | Media peer pools |
| Gen/AI services | Prompted assists + meters | Model weights/hosting | Portfolio + cost |
| Chat/productivity | Optional notification bridges | Conversations | Non-authoritative |

## Declaration requirements (before couple)

Every integration record includes conceptually:

1. Owner (human)  
2. Purpose and peer category  
3. Allowed spaces / tenancy scope  
4. Data classes in/out  
5. Risk class  
6. Reversibility notes  
7. Monitoring/health expectations  

Aligns with SOL-GOV-03 and M11 Control Plane.

## Ingress / egress principles

**Ingress**

- Normalize to OS event/command semantics.  
- Reject payloads that would create anonymous ownership.  
- Map external IDs into federation references—do not silently duplicate masters across clients.

**Egress**

- Authorize each egress intent against Permissions.  
- Prefer least data necessary.  
- Pre-release content egress requires Boundary/Security overlays.

## Sync patterns

| Pattern | Use |
|---------|-----|
| Event notify | Peer informs OS of change |
| OS emit | OS informs peer of milestone/pin |
| Scheduled reconcile | Drift detection for federation |
| On-demand fetch | Operator/builder triggered pull |

Conflict policy is declared per integration (peer-wins / OS-wins / manual quarantine)—**open defaults per category**.

## Failure isolation

- Peer outage degrades that peer’s features only.  
- Dead-letter queues preserve inspectability (P4).  
- Circuit-breaking prevents cascading media/search overload.  
- Credential expiry surfaces to operators/governors.

## Module mapping

| Concern | Modules |
|---------|---------|
| Boundary management | M11, M13 |
| Cost metering from peers | M10 |
| Media farm peers | M6 |
| DAM federation | M5 |
| IdP | M0 |
| External share peers | M8 |
| Commercial events out | M4 |

## Open decisions

- iPaaS vs first-party brokers vs hybrid.  
- Maximum acceptable sync lag by peer class.  
- Whether chat bridges are in v1 architecture scope at all.

## Explicit exclusions

No endpoint inventories, webhook URL designs, OAuth provider picks, or connector marketplace UI.
