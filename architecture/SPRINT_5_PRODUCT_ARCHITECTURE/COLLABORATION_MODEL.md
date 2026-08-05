# Collaboration Model

**Sprint:** 5 — Definition (6)  
**Date:** 2026-08-05

## Purpose

Define how people collaborate inside one AAS OS—internal teams, clients, freelancers, and vendors—without designing UI or APIs.

## Collaboration thesis

Collaboration is **work-object-centric and ownership-centric**, not chat-centric. Messages may exist, but truth lives on versioned work, review decisions, and delivery acceptance (Sprint 2 Frame.io-class pattern + Sprint 3 XP-01/XP-02).

## Participant classes (conceptual)

| Class | Relationship to tenancy | Typical rights (conceptual) |
|-------|-------------------------|-----------------------------|
| Internal builder | Full workspace member | Create/edit work within role; request review |
| Internal operator | Full workspace member | Orchestrate movement, queues, recovery |
| Internal governor | Org / control plane | Policy, portfolio, audit, brand gates |
| Client stakeholder | External or guest | Decision/review on attached objects; limited asset view |
| Freelancer / contractor | Time-bound external pocket | Scoped craft + review participation; auto-expiry |
| Vendor (post/VFX/sound) | External pocket + sync pins | Consume/publish against agreed pins (SOL-MED-02) |

## Collaboration modes

### 1. Owned review collaboration

Feedback and approvals attach to exact work units with owners and timestamps (SOL-REV-01). Multi-stakeholder routing clarifies decision rights (SOL-REV-02).

### 2. Publish–consume collaboration

Departments and vendors do not “email the latest”; they consume **published pins** (SOL-VER-02).

### 3. Boundary collaboration

Externals receive least-privilege, time-bound access with offboarding (SOL-EXT-01) and pre-release protection where needed (SOL-EXT-02).

### 4. Handoff collaboration

Design→build and dependency packages are inspectable and recoverable (SOL-HAN-01/02)—collaboration includes integrity, not only conversation.

### 5. Capacity-aware collaboration

Work assignment respects WIP/wait signals so collaboration does not silently create burnout debt (SOL-CAP-01; XP-04).

### 6. Commercially bounded collaboration

Revision rounds and client delays bind to workflow states so collaboration cannot unboundedly thrash unpaid work (SOL-COM-01).

## Decision rights model (conceptual)

Aligned with foundation “humans remain accountable”:

| Decision type | Default owner pattern |
|---------------|----------------------|
| Craft approval | Named creative owner or lead |
| Brand/compliance gate | Brand/governor role |
| Security/access grant | Security-capable governor / ops |
| Scope/commercial round | Producer/AM + commercial boundary state |
| Publish for consume | Publish owner distinct from casual editors |
| Delivery acceptance | Client or accepting authority |

**(Assumption)** Exact RACI matrices vary by org; AAS provides the **slots and state machine**, not a single universal org chart.

## What collaboration must never become

- Parallel SSOT in Slack/email (XP-01/XP-02 anti-pattern)  
- Permanent freelancer access after engagement end (CA-P0-3)  
- Client contamination across brand spaces (CA-P0-1)  
- Unowned “LGTM” without version binding  

## Relationship to modules

Collaboration is a **cross-cutting behavior** of Decision System, Work Truth, Collaboration Boundary, Commercial Boundaries, and Human Sustainability Ops—not a standalone chat product.
