# Participant Model

**Sprint:** 8  
**Date:** 2026-08-05

## Purpose

Define the five ecosystem participant types and how each engages marketplaces, libraries, learning, community, publishing, licensing, revenue, moderation, and governance—on **one Kernel**, with progressive complexity.

## Participant types

### 1. Individual creators

**Who:** Solo or micro-team content creators (aligned with Sprint 5 Creator Workflow / Sprint 3 YouTubers & content creators).  
**Primary jobs in ecosystem:** Acquire stock/audio/fonts; use templates; learn workflows; light community; publish via integrations; earn from listings when selling; keep rights clear without enterprise ceremony.  
**Progressive complexity:** Start with curated libraries and low-risk plugins; inherit brand/control overlays when working with sponsors.

### 2. Freelancers

**Who:** Independent specialists engaged by agencies/brands for scoped work.  
**Primary jobs:** Appear in Creator Marketplace; receive time-bound workspace access (M8); consume only entitled brand/stock resources; deliver via Ship; protect portfolio IP vs client IP; offboard cleanly.  
**Trust edge:** Least privilege + TTL grants; no residual access after engagement.

### 3. Agencies

**Who:** Multi-client creative shops (Sprint 3 agencies; Sprint 5 team/agency journeys).  
**Primary jobs:** Client/brand isolation across libraries; reuse templates without contamination; hire freelancers in-ecosystem; sell agency packs/templates; enforce commercial rounds (M4); moderate what clients can see.  
**Trust edge:** Nested tenancy; cross-client reuse requires explicit publish/permission.

### 4. Enterprise organizations

**Who:** Brands, in-house studios, CoEs (foundation CoE/governor personas; Sprint 5 Enterprise Workflow).  
**Primary jobs:** Enterprise Marketplace allowlists; Brand Asset Library as policy source; plugin portfolio governance; licensing compliance at scale; learning for standards; publishing with brand/a11y gates; ecosystem governance dashboards for risk—not vanity.  
**Trust edge:** Control Plane overlays all ecosystem surfaces; shadow catalogs disallowed.

### 5. Marketplace partners

**Who:** Rights holders, stock/catalog providers, plugin authors, template studios, learning publishers, channel/publish peers (declared via Extension Fabric).  
**Primary jobs:** List governed offerings; declare rights & risk class; receive revenue share; meet moderation & supply-chain trust; integrate as peers—not second SSOTs.  
**Trust edge:** Partner trust class; reversible coupling; owner accountable in portfolio.

## Role slots vs participant types

Participant type ≠ Kernel role slot. A freelancer may be Builder in one pocket and External in another. Ecosystem surfaces respect Sprint 6 permissions dimensions: principal, tenancy, role slot, object scope, action, time, policy overlays.

| Participant type | Typical Kernel slots | Typical ecosystem actions |
|------------------|----------------------|---------------------------|
| Creator | Builder, Reviewer | License, apply, list, learn, publish |
| Freelancer | External → Builder (scoped) | Engage, consume entitled, deliver, offboard |
| Agency | Builder, Operator, Governor (client spaces) | Curate, hire, isolate, commercialize |
| Enterprise | Governor + delegated Builder/Operator | Allowlist, brand policy, portfolio, audit |
| Partner | Service/partner principal + human owner | List, update rights, settle revenue, remediate |

## Shared obligations (all types)

1. **Ownership is mandatory** for listings, plugins, and brand libraries (P2).  
2. **Rights before reuse** — entitlement precedes governed consume.  
3. **No parallel SSOT** — community/marketplace chat is not review/delivery truth.  
4. **Least privilege** for cross-space and external access.  
5. **Auditability** of license grants, enablements, and moderation decisions.

## Participant × ecosystem surface (summary)

| Surface | Creator | Freelancer | Agency | Enterprise | Partner |
|---------|---------|------------|--------|------------|---------|
| Asset Marketplace | Buy/sell | Consume entitled | Multi-client buy/sell | Allowlisted buy | Supply listings |
| Template Marketplace | Use/sell | Use scoped | Client packs | Approved packs | Supply |
| Plugin Marketplace | Curated packs | Policy-limited | Team enable | Portfolio gated | Publish packs |
| Creator Marketplace | Offer services | Offer services | Hire | Hire vetted | Talent networks (opt.) |
| Enterprise Marketplace | N/A / light | N/A | Seller to enterprise | Primary buyer | Certified vendor |
| Libraries | Personal+licensed | Entitled only | Brand+stock | Brand master | Federated supply |
| Learning / Community | Heavy | Onboarding | Playbooks | Standards training | Partner docs |
| Publishing | Channel ship | Client deliver | Client deliver | Brand channels | Channel peers |
| Licensing / Revenue | Earn & spend | Earn services | Margin + sell | Compliance spend | Revenue share |
| Moderation / Governance | Subject to | Subject to | Enforce client | Define policy | Remediate |

## Anti-patterns

- Separate “creator product” vs “enterprise product” ecosystems  
- Partners writing directly into client spaces without Boundary  
- Freelancers retaining library entitlements after offboard  
- Agencies silently sharing one client’s brand library with another
