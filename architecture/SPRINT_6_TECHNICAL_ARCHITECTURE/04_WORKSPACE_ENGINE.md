# 04 — Workspace Engine

**Sprint:** 6 — Definition (4)  
**Date:** 2026-08-05

## Purpose

Define the **Workspace Engine** as the technical realization of Sprint 5 Workspace Architecture and the placement substrate for M0 and all modules.

## Role

The Workspace Engine manages **governed boundaries of work**—people, policies, projects, and attribution keys—independent of UI chrome or file-system metaphors.

## Responsibilities

1. Maintain workspace kind graph and nesting (org, client/brand, project/production, creator channel, external pocket, automation portfolio space).  
2. Resolve **context stack** for a session or automation run.  
3. Apply **policy inheritance** from parent to child (brand, security, retention, a11y expectations).  
4. Provide **membership attachment points** for Permissions Architecture.  
5. Provide **attribution keys** for Capacity (M9) and Cost (M10).  
6. Manage lifecycle states: active, paused, archived, offboarded.  
7. Enforce peer isolation defaults (client contamination prevention).  
8. Support portfolio spanning views for governors without inventing a second tenancy model.

## Conceptual model

```
Organization Workspace
  └─ Client / Brand Space*
       └─ Project / Production Space  ─┬─ External Collaboration Pocket(s)
       └─ Creator Channel Space*      ─┘
  └─ Automation Portfolio Space (org-scoped inventory view)
```

`*` optional depending on tenant type (agency vs creator vs enterprise).

## Engine interfaces (conceptual contracts)

| Contract | Direction | Meaning |
|----------|-----------|---------|
| ResolveContext | In ← shells/services | Return active path + effective policy bundle |
| MutateMembership | In ← kernel/ops | Add/remove/role-change members |
| AttachObject | In ← domains | Bind work objects to space tenancy |
| InheritPolicy | Internal | Compute effective policy for child |
| LifecycleTransition | In ← ops/governors | Pause/archive/offboard with side effects |
| AttributionKey | Out → M9/M10 | Stable keys for rollups |
| SpanQuery | In ← Control Plane | Authorized cross-project portfolio listing |

No wire formats specified.

## Interactions with other components

| Peer | Interaction |
|------|-------------|
| Permissions | Engine supplies space + role slots; Permissions decides allow/deny |
| Truth / Asset / Decision | Objects resolve inside space tenancy |
| Boundary (M8) | Pockets are workspace kinds with stricter lifecycle |
| Control (M11) | Portfolio space + policy templates |
| Events | Emits space lifecycle and membership change facts |
| Search | Indexes scoped by tenancy; contamination-safe queries |
| Presentation | Projects context stack; does not own it |

## Isolation & publish rules (engine-enforced)

1. **Default deny** cross-client editable master access.  
2. **Cross-space consume** only via publish pins / explicit grants (M1/M8).  
3. **External pockets** attach to specific objects; cannot climb to org root.  
4. **Archive/offboard** freezes membership while retaining audit accountability.

## Performance considerations

- Context resolution is on the hot path → must be cacheable with invalidation on membership/policy change.  
- Portfolio span queries are heavier → eventual projections acceptable if authz rechecked on drill-in.

## Failure modes

| Failure | Fail behavior |
|---------|---------------|
| Ambiguous context | Reject operation (clarity over guess) |
| Broken inheritance config | Fail closed to parent-restrictive defaults **(Assumption)** |
| Orphaned pocket past expiry | Auto-transition to offboarded; revoke sessions |

## Module mapping

Primary: **M0**. Substrate for **M1–M13**. Directly realizes Sprint 5 `WORKSPACE_ARCHITECTURE.md`.

## Open decisions

- Whether portfolio space is a true workspace kind or a projection over org.  
- Hard vs soft delete semantics for archived spaces (retention policy-driven).  
- Multi-region tenancy pinning for regulated enterprises.

## Explicit exclusions

Not a UI layout engine, window manager, or filesystem replacement for media storage.
