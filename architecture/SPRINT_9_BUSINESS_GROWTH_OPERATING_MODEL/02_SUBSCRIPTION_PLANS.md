# 02 — Subscription Plans

**Sprint:** 9 — Business Area  
**Date:** 2026-08-05  
**Business module:** B1b

## Purpose within the one Studio OS

Define **architectural tiers and entitlement packaging** for self-serve and mid-market access—value packaging of OS depth, not UI pricing pages.

## Design principles

1. **Progressive complexity** — early tiers unlock productive creative ops without enterprise ceremony (P5).  
2. **Entitlement-backed** — each plan maps to entitlement bundles (E5a) + module depth, not cosmetic labels.  
3. **Ecosystem-aware** — plans include marketplace *consume* rights and listing privileges by risk class.  
4. **Assumptions labeled** — illustrative price bands below are hypotheses for planning, not committed pricing.

## Architectural tiers (conceptual)

| Tier | Primary participant | Entitlement / value packaging (conceptual) |
|------|---------------------|--------------------------------------------|
| **Starter / Free** | Exploring creators | Limited workspaces/projects; curated library browse; learning basics; no high-risk plugins; community read |
| **Creator** | Individual creators | Full creator workflow spine (truth, review lite, assets, ship lite); personal brand library; marketplace buy; limited sell |
| **Pro / Freelancer** | Freelancers & power creators | Multi-client pockets (M8); commercial milestones (M4); Creator Marketplace supply; higher listing quotas; cost signals (M10) |
| **Studio / Agency** | Agencies & small studios | Multi-seat; nested client tenancy; brand isolation; agency packs sell; team enable of mid-risk plugins; capacity signals (M9) |
| **Business** | Growing in-house teams | Org tenancy; allowlist lite; Learning standards paths; support escalation; spend visibility |
| **Enterprise** | Brands / CoEs | See [03_ENTERPRISE_LICENSING.md](./03_ENTERPRISE_LICENSING.md)—not a self-serve SKU clone |

Cross-tier rule: Enterprise is a **licensing mode**, not merely “Business + more seats.”

## Entitlement dimensions (plan logic)

| Dimension | How tiers differ |
|-----------|------------------|
| Seats / principals | Soft caps → hard org pools |
| Workspaces / nested clients | 1 → N with isolation |
| Module depth | Core spine → Control Plane / Inclusive Quality / Extension Fabric |
| Marketplace sell privileges | None → limited → certified |
| Plugin risk class enablement | Low only → med with review → portfolio gated |
| Library pools | Personal → team → org brand master |
| Support / success | Community → standard → dedicated (see 12/13) |
| Audit / evidence export | Minimal → full enterprise packs |

## Illustrative price assumptions (labeled — not commitments)

**Assumption A-B03 (illustrative monthly list, USD, 2026 planning context):**

| Tier | Assumed band |
|------|----------------|
| Starter | $0 |
| Creator | $15–$29 / seat |
| Pro / Freelancer | $35–$59 / seat |
| Studio / Agency | $79–$129 / seat (or small-team pack) |
| Business | $149–$249 / seat |
| Enterprise | Custom (see 03) |

Annual discount, regional PPP adjustments, and education discounts are open (OD-B03, OD-B08).

## Marketplace interaction with plans

- **Buy:** available from Creator up, subject to entitlement + org allowlists.  
- **Sell:** progressive—public listing may require Pro+ and approval process (09).  
- **Credits / usage meters (conceptual):** AI-assist resource use and heavy media logistics may attach usage envelopes (aligns M10; Sprint 6 invocation cost awareness)—not a separate product.

## Boundaries

| In-model | Out |
|----------|-----|
| Tier logic, entitlements, progressive gates | Checkout UI, promo banners, A/B test plans |
| Conceptual seat/pack definitions | Payment processor selection |

## Open decisions

- OD-B01: Whether Starter includes any sell path.  
- OD-B03: Seat vs workspace-primary metering for agencies.  
- Exact module-to-tier matrix deferred until packaging validation (G-B01).
