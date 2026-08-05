# 05 — Enterprise Marketplace

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E1e

## Purpose within the one Studio OS

Provide **policy-governed, allowlisted catalogs** of assets, templates, plugins, partners, and services suitable for enterprise creative organizations—making the safe path the productive path (philosophy §3) without a shadow procurement bazaar.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Appear only if enterprise-certified / invited |
| Freelancers | Vetted supplier lists |
| Agencies | May sell into enterprise catalogs |
| Enterprise | Primary buyer/governor of allowlists |
| Partners | Certified vendors with trust class |

## Core objects & relationships (conceptual)

- **Enterprise catalog** — org-scoped view over approved listings  
- **Allowlist / blocklist policy** — Control Plane object  
- **Certification record** — partner trust class + attestations  
- **Procurement entitlement** — org- or space-level license pools  
- **Exception request** — governed path to use non-listed items temporarily

## Lifecycle / workflows

```
Partner applies / is invited for certification
  → Risk, rights, security review (M11/M3)
  → Listed in enterprise catalog
  → Spaces consume only catalog (or logged exceptions)
  → Continuous monitoring: moderation, CVEs analog for packs, rights changes
  → Decertify / suspend propagates to enablement
```

## Trust, licensing, and rights touchpoints

- Enterprise license pools may differ from public marketplace terms.  
- Brand and security policies can hide entire categories.  
- Audit evidence for who approved what into the catalog.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M11 | Primary — portfolio & integration boundary management |
| M0 | Org tenancy & delegated governors |
| M3 | Approval routing for certification/exceptions |
| M13 | Certified plugins/integrations only |
| M5 | Approved asset sources |
| M10 | Org spend visibility across catalog |
| M8 | Partner engagements under boundary |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Catalog policy, certification, entitlements | Corporate procurement/ERP purchasing |
| Continuous trust monitoring signals | Legal MSA repositories |

Distinct from public Asset/Plugin marketplaces: **Enterprise Marketplace is a control overlay and curated storefront**, not a separate identity universe.

## Assumptions & open decisions

- A-E04; OD-E05 private vs shared catalogs; OD-E09 air-gapped subset.  
- Exact certification checklist depth is G-E03.

## How it reduces need to leave the Studio

Enterprises acquire and enable creative resources under CoE policy inside AAS instead of unmanaged shadow subscriptions and agent sprawl (EN-P0/P1 themes).
