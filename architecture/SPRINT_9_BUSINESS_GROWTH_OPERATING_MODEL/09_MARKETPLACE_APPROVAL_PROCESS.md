# 09 — Marketplace Approval Process

**Sprint:** 9 — Business Area  
**Date:** 2026-08-05  
**Business module:** B2b

## Purpose within the one Studio OS

Define the **operating approval process** for listings, packs, and enterprise catalog entry—operationalizing Sprint 8 moderation (E5c), governance (E5d), and Enterprise Marketplace certification (E1e) as business process architecture.

## Scope of approval

| Object | Approval intensity |
|--------|--------------------|
| Asset / template listing (low risk) | Automated checks + spot human |
| Audio/font/stock with rights claims | Rights metadata validation + partner attestations |
| Plugin / automation pack | Risk-class review; security/supply-chain analog |
| AI resource catalog entry | Allowlist policy (OD-E08); heightened |
| Creator Marketplace profile / services | Identity + conduct baseline |
| Enterprise catalog certification | Full trust-class review (M11/M3) |

## Process stages (canonical)

```
1. Submit — seller/partner declares metadata, rights, risk self-class
2. Pre-checks — policy pack automated signals (A-E08 hybrid)
3. Human review — when risk threshold or enterprise path requires
4. Decision — approve / approve-with-constraints / reject / request changes
5. Publish — listing live under surface + tenancy rules
6. Continuous — post-publish monitoring; recertify on material change
7. Appeal — fairness path (OD-E06)
```

## Decision rights

| Actor | Authority |
|-------|-----------|
| Seller | Submit, remediate, appeal |
| Platform moderators | Standard public approvals / sanctions |
| Enterprise governors | Org catalog allowlists & exceptions (E1e) |
| Partner owners | Supply-side remediation |
| Control Plane (M11) | Policy packs; suspend enablements |

## SLA architecture (assumptions)

**A-B15 (illustrative):**

| Path | Target decision window |
|------|------------------------|
| Low-risk asset/template | Hours to 2 business days |
| Plugins / AI resources | Several business days |
| Enterprise certification | Weeks (evidence-heavy) |
| Takedown emergency | Hours |

Exact SLAs remain OD-E06 / OD-B07.

## Fairness & creator-fair rules

- Transparent rejection reasons where legally/safely possible.  
- No silent shadow bans without audit evidence (E5c).  
- Paid partners do not skip safety gates (anti pay-to-bypass).  
- Progressive complexity: first listing guided; enterprise ceremony not forced on solo creators for low-risk items.

## Integration

| Sprint 8 / 5 | Touchpoint |
|--------------|------------|
| E5c | Cases, signals, actions |
| E5d | Trust class assignment |
| E1e | Certification record |
| M3 | Multi-stakeholder escalations |
| M13 | Plugin enablement gate |
| M11 | Portfolio ownership on approve |

## Boundaries

Not implementation of review tools or queues UI. Legal counsel / law enforcement remain external handoffs.
