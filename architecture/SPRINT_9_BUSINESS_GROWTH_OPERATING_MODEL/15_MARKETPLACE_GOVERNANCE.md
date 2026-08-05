# 15 — Marketplace Governance

**Sprint:** 9 — Business Area  
**Date:** 2026-08-05  
**Business module:** B2c

## Purpose within the one Studio OS

Define **business-side marketplace governance**—policies, portfolio oversight, partner trust, and controlled change for commercial surfaces—extending Sprint 8 E5d Ecosystem Governance into operating ownership and decision rights.

## Governance scope

| Surface | Governance concerns |
|---------|---------------------|
| Public marketplaces | Category policy, quality bars, fee changes |
| Enterprise catalogs | Allowlists, certification, exceptions |
| Libraries | Federated supply rights, brand masters |
| Plugins | Risk class portfolio, suspend/retire |
| Services | Fraud, labor-adjacent risk flags |
| Pricing/split policies | Transparent change control |

## Operating roles

| Role | Accountability |
|------|----------------|
| Platform Ecosystem Governor | Cross-tenant integrity; policy packs |
| Trust & Safety Lead | Abuse/IP ops (16) |
| Partner Ops | Certification lifecycle (06) |
| Commercial Ops | Split/fee policy proposals |
| Enterprise CoE (customer) | Org catalog policy inside tenancy |
| Listing owners | Remediation & ownership (P2) |

## Policy change control

```
Propose policy/fee/split change
  → Impact assessment (sellers, buyers, enterprise contracts)
  → Review (safe change — P3)
  → Communicate notice window (A-B20)
  → Activate with audit evidence
  → Monitor marketplace health KPIs
  → Rollback path if trust or liquidity breaks
```

**Assumption A-B20:** Material fee/split changes require advance notice to sellers; emergency safety suspensions are immediate.

## Portfolio health reviews

Governors observe (non-vanity):

- Trust-class distribution  
- Concentration risk (single partner dependency)  
- Moderation load vs GMV  
- Shadow catalog attempts inside enterprise tenants  
- Plugin risk backlog  
- Dispute/chargeback adjacency signals (gap-aware)

## Relationship to E5d

E5d defines **objects** (policy set, trust class, portfolio, risk register, evidence pack). This document defines **who runs them commercially** and how fee/economy changes are governed without contradicting E5d.

## Anti-patterns

- Silent take-rate changes  
- Enterprise exceptions without audit  
- Governance theater dashboards that ignore operational reality (P4)  
- Fragmenting marketplace governance into a separate legal entity model that breaks OS entitlements

## Boundaries

Corporate GRC tools optional federation. Legal MSA repositories external.
