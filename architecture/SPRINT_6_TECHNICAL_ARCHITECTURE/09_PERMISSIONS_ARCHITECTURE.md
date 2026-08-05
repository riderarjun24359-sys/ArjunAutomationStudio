# 09 — Permissions Architecture

**Sprint:** 6 — Definition (9)  
**Date:** 2026-08-05

## Purpose

Define how AAS authorizes actions across nested workspaces, work objects, and external pockets—aligned with foundation E3 (security and tenancy by design) and Sprint 5 roles/grants.

## Role

Permissions are a **TL2 cross-cutting control plane** used by every domain service and engine. Presentation may hide actions; **server enforcement is authoritative**.

## Authorization dimensions

| Dimension | Meaning |
|-----------|---------|
| Principal | Human, service account, or governed automation identity |
| Tenancy context | Org / brand / project / channel / pocket |
| Role slots | Builder, operator, reviewer, external, governor (conceptual) |
| Object scope | Version, asset, review, delivery, automation instance, space |
| Action | Read, mutate, publish, approve, grant, configure policy, etc. |
| Time | Grant TTL; project active window |
| Policy overlays | Brand, pre-release, retention, a11y required gates |

Effective allow = intersection of all dimensions (deny overrides).

## Model pattern (vendor-neutral)

**(Assumption)** A hybrid of **RBAC + resource grants + policy attributes** fits creative ops better than pure global roles:

1. **Role bindings** at workspace membership level.  
2. **Object ACLs / attachments** for review shares and pocket attaches.  
3. **Attribute/policy rules** for brand isolation, pre-release, commercial locks.  
4. **Capability tokens (conceptual)** for time-bound external access—revocable.

No specific policy language product is selected.

## Role slots (conceptual defaults)

| Slot | Typical allows |
|------|----------------|
| Builder | Create/edit working versions in space; request review |
| Operator | Orchestrate logistics/queues; recover jobs |
| Reviewer | Comment/decide on attached objects per routing |
| External | Subset via pocket grant only |
| Governor | Policy, portfolio, audit, brand gates, integration boundaries |

Orgs may specialize slots; AAS provides the **slot mechanism**, not one universal RACI (Sprint 5 assumption).

## Enforcement points

1. Edge/session establishment  
2. Workspace context bind  
3. Domain command entry  
4. Media job worker fetch  
5. Integration broker egress/ingress  
6. Search query filter  
7. Plugin runtime invocation  

Bypass of these points is an architectural defect.

## External collaboration permissions

Aligned with SOL-EXT-01/02:

- Grants enumerate object set + actions + expiry.  
- Offboard transitions revoke sessions and refresh tokens.  
- Pre-release flag can downgrade master read to proxy read.  
- Contaminating cross-brand grants require elevated governor approval **(Assumption)**.

## Automation & plugin principals

Governed automation packages run as **non-human principals** with:

- Declared owner (human) in portfolio (M11)  
- Least-privilege scopes  
- Visible in audit  
- Cost attribution identity  

Unmanaged “run as user with full power” is anti-pattern.

## Decision rights vs permissions

Permissions answer “may this principal invoke this action?”  
Decision rights (M3) answer “whose judgment counts for this approval type?”  
Both must agree: having comment permission ≠ being the accepting authority.

## Auditability

Permission grants, denials of sensitive actions, and policy changes write to Audit/evidence plane. Observability may sample denials for security ops.

## Module mapping

Kernel M0 owns membership attachment; M8 specializes external grants; M11 defines policy overlays; all modules consume enforcement.

## Open decisions

- Centralized PDP (policy decision point) vs library-enforced checks.  
- Delegation/impersonation rules for support operators.  
- Cross-org guest federation depth.

## Explicit exclusions

No IAM product selection, no OAuth flow diagrams as mandates, no ACL table schemas.
