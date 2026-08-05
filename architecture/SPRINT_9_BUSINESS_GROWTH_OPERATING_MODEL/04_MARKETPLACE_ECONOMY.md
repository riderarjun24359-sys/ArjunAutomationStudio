# 04 — Marketplace Economy

**Sprint:** 9 — Business Area  
**Date:** 2026-08-05  
**Business module:** B2a

## Purpose within the one Studio OS

Define the **economic operating system** of marketplaces (Sprint 8 E1a–E1e): how supply, demand, price signals, take rates, and liquidity interact under Trust Economy—without contradicting E5a/E5b.

## Marketplace surfaces in one economy

| Surface (E1) | Economic role |
|--------------|---------------|
| Asset Marketplace | High-volume rights commerce |
| Template Marketplace | Pattern commerce + instantiation value |
| Plugin Marketplace | Higher-trust, higher-review commerce (risk-priced) |
| Creator Marketplace | Services/talent engagement economics |
| Enterprise Marketplace | Curated/procurement overlay; may use private rates |

## Economic loop

```
Supply (creators/partners/agencies) list under approval (09)
  → Demand (all participants) discover under policy
  → Offer accepted → Transaction event (E5b)
  → Split applied (platform / seller / optional affiliate)
  → Entitlement minted (E5a)
  → Consume/apply in OS → Cost signal (M10)
  → Reputation & moderation evidence update liquidity quality
  → Governance observes portfolio health (15 / E5d)
```

## Price formation (architectural)

| Mechanism | Where used |
|-----------|------------|
| Seller-set price | Public asset/template listings (default) |
| Platform-suggested bands | Optional guidance; not forced (A-B06) |
| Enterprise negotiated / private rates | E1e / certified partners (E5b transparency still required) |
| Service quotes / milestones | Creator Marketplace (OD-E04 inherited) |
| Subscription-included quotas | Plan entitlements reducing marginal purchase friction |

## Take-rate architecture

Platform compensation is a **split policy object** (E5b), not a hidden tax.

**Assumption A-B07 (illustrative bands — not commitments; aligns OD-E02):**

| Listing type | Assumed platform share band |
|--------------|----------------------------|
| Assets / stock-like | 15–30% |
| Templates | 15–30% |
| Plugins | 20–35% (higher review cost) |
| Services (Creator Marketplace) | 10–20% of engagement fee events |
| Enterprise private catalog | Negotiated; may use certification fee + lower take |

Creator-fair principle (A-E07): splits transparent to sellers; no silent relicensing that redirects seller revenue.

## Liquidity & quality

Economy health ≠ GMV vanity. Operating signals:

- Repeat purchase / re-license rate  
- Entitlement-to-apply rate (bought but unused = weak value)  
- Moderation incident rate per GMV  
- Partner trust-class distribution  
- Time-to-first successful apply for new buyers  

## Anti-patterns

- Race-to-bottom unmoderated bazaar  
- Enterprise private deals that break audit model  
- Separate marketplace wallet identity outside Kernel  
- Subsidizing GMV while destroying trust (hurts sustainability — see 20)

## Boundaries

Payment settlement external (A-E02). Dispute economics remain gap-aware (G-E05 → G-B05).
