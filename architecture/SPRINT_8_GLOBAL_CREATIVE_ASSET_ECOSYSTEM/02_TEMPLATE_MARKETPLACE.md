# 02 — Template Marketplace

**Sprint:** 8 — Ecosystem Area  
**Date:** 2026-08-05  
**Ecosystem module:** E1b

## Purpose within the one Studio OS

Exchange of **creative/project templates** (structure, starter assets, recommended gates) that instantiate into Kernel projects/workspaces with lineage—reducing one-off setup and external template-store hopping.

## Participants / roles

| Participant | Role |
|-------------|------|
| Creators | Use channel/series templates; sell starter packs |
| Freelancers | Instantiate only allowed templates in engagement |
| Agencies | Maintain client-safe template libraries; sell agency systems |
| Enterprise | Approve template catalogs; bind brand/a11y defaults |
| Partners | Publish certified template packs |

## Core objects & relationships (conceptual)

- **Template listing** — versioned template offer  
- **Template definition** — conceptual package: structure, default assets refs, recommended review/delivery gates  
- **Instantiation** — creates project/space objects under M0 with provenance to template version  
- **Dependency catalog** — declared refs (fonts, stock, plugins) for M2 integrity  
- **Entitlement** — right to instantiate / redistribute per license

## Lifecycle / workflows

```
Author publishes template version
  → Moderation + dependency declaration check
  → Discover / enterprise allowlist
  → Entitle & instantiate into workspace
  → Inherited gates (brand/a11y/review) attach as policy suggestions or mandates
  → Production proceeds on OS spine
  → Template updates do not silently mutate live projects (pin to version)
```

## Trust, licensing, and rights touchpoints

- Templates may embed or reference licensed resources; instantiation must not launder rights.  
- Redistribution rights separate from use rights.  
- Enterprise may freeze approved template versions.

## Integration with Sprint 5 modules

| Module | Integration |
|--------|-------------|
| M0 | Instantiation into projects/workspaces |
| M1/M2 | Version identity; dependency/catalog integrity |
| M3/M12 | Default review & a11y gate recommendations |
| M5 | Starter assets enter continuum |
| M7 | Delivery checklist templates |
| M11 | Brand-compliant template allowlists |
| M13 | Templates may declare optional plugin packs |

## Boundaries

| In-ecosystem | External handoff |
|--------------|------------------|
| Template catalog, instantiate, provenance | Craft-tool project files as optional peer exports |
| Rights on embedded refs | Payment for paid templates |

Distinct from **Workflow Template Library (15)** which focuses on orchestration patterns; this marketplace focuses on **exchange/commerce of creative/project templates**.

## Assumptions & open decisions

- Instantiation is copy-from-version, not live-link mutation **(Assumption)**.  
- OD-E01 category priority; overlap taxonomy with Area 15 is an open packaging decision.

## How it reduces need to leave the Studio

Teams start from governed templates inside the OS instead of downloading random template ZIPs and losing ownership/rights context.
