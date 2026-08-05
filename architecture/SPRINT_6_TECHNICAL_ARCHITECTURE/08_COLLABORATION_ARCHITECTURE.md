# 08 — Collaboration Architecture

**Sprint:** 6 — Definition (8)  
**Date:** 2026-08-05

## Purpose

Define the technical architecture for **work-object-centric collaboration** among internal members, clients, freelancers, and vendors—realizing Sprint 5 Collaboration Model without designing chat UI or APIs.

## Thesis

Collaboration is implemented as **TL5 Interaction & Collaboration Plane** + domain services (especially M3 Decision, M8 Boundary, M4 Commercial, M9 Capacity). Messages may exist; **truth lives on versioned work, decisions, and acceptance**.

## Collaboration planes

| Plane | Responsibility |
|-------|----------------|
| Decision collaboration | Review cycles, comments-as-annotations bound to versions, routing |
| Publish–consume collaboration | Pins as the only safe cross-party consume mechanism |
| Boundary collaboration | Time-bound pocket sessions for externals |
| Handoff collaboration | Inspectable packages/dependencies (M2) |
| Presence / awareness | Ephemeral who-is-viewing signals (non-authoritative) |
| Notification intent | Deliver “needs decision / grant expiring / QC failed” intents |

## Participant session model

```
Principal
  → Membership or External Grant
    → Workspace / Pocket context
      → Attached work object set
        → Allowed collaboration modes
```

External sessions cannot escalate to org portfolio views.

## Real-time vs async

| Mode | Use |
|------|-----|
| Async authoritative | Decision states, publishes, acceptances, grant changes |
| Near-real-time | Review annotation fan-out, presence, queue updates |
| Batch | Digest notifications, capacity reports |

**(Assumption)** Near-real-time uses a subscription/fan-out pattern; technology choice open.

## Binding rules (invariants)

1. Feedback/approvals attach to **exact work unit identity** (SOL-REV-01).  
2. Multi-stakeholder routing encodes **decision rights slots**, not informal @everyone.  
3. Commercial rounds can block or classify revision paths (M4).  
4. Capacity signals can warn/block assignment thrash (M9)—policy decides hard vs soft.  
5. Pre-release protection may force proxy-only collaboration (M8).  
6. No parallel SSOT: integrations that import comments must map onto work objects or be clearly non-authoritative.

## Notification architecture (conceptual)

Notification Intent Service (logical):

- Subscribes to domain events (review requested, pin published, grant expiring, delivery QC fail).  
- Respects channel preferences and quiet hours (creator cadence adjacency).  
- Never grants access by itself—access remains Permissions/Boundary.

## Conflict & concurrency

- Decision records use clear ownership + timestamps; concurrent approvals resolve via domain rules (e.g., role precedence)—**open detailed matrix**.  
- Annotation overlap is allowed; authoritative state is decision outcome, not comment count.  
- Optimistic client edits reconcile to server rejection if pin moved.

## Module mapping

| Behavior | Modules |
|----------|---------|
| Owned review | M3 |
| Publish–consume | M1, M5 |
| External pockets | M8 |
| Commercial bounds | M4 |
| Capacity-aware assign | M9 |
| Vendor sync collab | M6 + M1 pins |
| Inclusive review checks | M12 |

## Open decisions

- Depth of built-in messaging vs reliance on external chat peers.  
- CRDT vs turn-based models for co-annotation.  
- Mandatory watermarking policies per tenant.

## Explicit exclusions

No chat product UI, no webhook catalogs, no WebRTC vendor selection.
