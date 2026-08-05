# 02 — Frontend Architecture

**Sprint:** 6 — Definition (2)  
**Date:** 2026-08-05

## Purpose

Define **logical presentation and client concerns** for realizing the AAS OS. This is not UI design, visual systems, wireframes, or client framework selection.

## Scope

**In:** client shells, context projection, progressive complexity logic, offline/degraded modes, client trust boundaries, accessibility of interaction semantics.  
**Out:** screens, components, CSS, design tokens, framework/runtime brand choices.

## Architectural role (TL6)

The presentation layer is a **projector** of kernel + domain truth into human sessions. It never becomes a competing SSOT for versions, decisions, or grants.

## Client shell kinds (logical)

| Shell kind | Role | Progressive complexity |
|------------|------|------------------------|
| Creator shell | Cadence-focused contexts; hide dormant enterprise planes | High progressive hiding |
| Team production shell | Project-centric craft orchestration | Standard |
| Review / stakeholder shell | Decision participation on attached objects | Narrow surface |
| External pocket shell | Time-bound least privilege | Strictly scoped |
| Operator shell | Queues, recovery, logistics health | Ops depth |
| Governor / control shell | Portfolio, policy, brand, audit | Enterprise depth |

**(Assumption)** Multiple shells can share one client platform codebase with capability flags—not separate products.

## Context projection model

Aligned with Sprint 5 workspace stack:

```
Session
  └─ Active tenancy path (org → brand? → project/channel)
       └─ Active work object (version / review / delivery / automation)
            └─ Capability facets enabled by role + policy + progressive profile
```

Presentation logic:

1. Resolves context from Workspace Engine.  
2. Requests domain projections (read models) for the active object.  
3. Surfaces only actions permitted by Permissions Architecture.  
4. Emits user intents as commands; does not invent domain outcomes.

## Logical client layers

```
┌─────────────────────────────────────┐
│ Shell composition (which facets on) │
├─────────────────────────────────────┤
│ Context & navigation logic          │  ← Sprint 5 IA regions as logic, not menus
├─────────────────────────────────────┤
│ Work-object presenters              │  ← bind to version/decision/asset IDs
├─────────────────────────────────────┤
│ Intent dispatcher / sync bridge     │  ← commands + subscriptions (conceptual)
├─────────────────────────────────────┤
│ Local cache / optimistic UI buffer  │  ← disposable; reconciles to server truth
├─────────────────────────────────────┤
│ Device & media preview adapters     │  ← proxies/previews, not masters
└─────────────────────────────────────┘
```

## State ownership rules

| State | Owner |
|-------|-------|
| Authoritative version/pin/decision | Backend domain (TL4) |
| Membership/grants | Kernel (TL2) |
| Ephemeral presence | Collaboration plane (TL5) |
| Draft form input before commit | Client (discard-safe) |
| Optimistic placeholders | Client until ack/reconcile |
| Search results | Index plane (eventual); click-through revalidates |

## Progressive complexity (technical)

Foundation P5 realized as **capability facets**:

- Default facets: workspace home, work truth, light review, asset findability.  
- Unlockable facets: control plane, deep audit, brand gate configuration, integration portfolio.  
- Facets gated by org policy and role—not by shipping a second app.

## Offline / degraded modes (conceptual)

| Mode | Behavior |
|------|----------|
| Online authoritative | Full command/query |
| Degraded connectivity | Read cached projections; queue non-critical intents; block grant/security mutations |
| Preview-only | External/review shells may rely on approved proxies |
| Media-heavy local assist | Optional edge cache for proxies **(Assumption)**; masters remain governed |

## Accessibility of interaction (not visual design)

Presentation logic must expose semantic structure for assistive tech and keyboard operation as a **quality attribute of the client platform**, aligning with M12 Inclusive Quality. Exact widget choices are out of scope.

## Security boundaries (client)

- Secrets and long-lived credentials do not reside in presentation logic.  
- External pocket shells cannot escalate context stack.  
- Client must treat all cached data as potentially stale and policy-revocable.  
- Pre-release protection may require watermarked/proxy-only previews (M8).

## Module mapping

| Presentation concern | Modules |
|----------------------|---------|
| Context stack | M0 |
| Review participation | M3, M8 |
| Asset findability surfaces | M5 |
| Delivery acceptance | M7 |
| Capacity/cost signals display | M9, M10 |
| Portfolio/governor facets | M11, M13 |
| A11y participation | M12 |

## Open decisions

- Single vs multiple deployable client artifacts.  
- Degree of native/desktop adjacency for media-heavy operators.  
- Real-time transport technology (pattern: subscription channel—not a vendor pick).

## Explicit exclusions

No screens, no component libraries, no CSS frameworks, no SPA/SSR framework selection.
