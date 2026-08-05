# Product Boundaries

**Sprint:** 5 — Definition (15)  
**Date:** 2026-08-05

## Purpose

State what is **in** and **out** of the AAS product OS, aligning `docs/PRODUCT_SCOPE.md` with Sprint 4 assumptions and the creative-ops reality from Sprints 2–3.

## In-platform (conceptual product territory)

The OS includes orchestration and governance of:

| In | Notes |
|----|-------|
| Automation design craft for creative ops workflows | Intent, ownership, lifecycle |
| Operational control of those automations | Run, observe, recover conceptually |
| Version truth, publish–consume integrity | Pillar 1 |
| Review/approval orchestration | Pillar 2 |
| Asset findability, variant orchestration | Pillar 3 |
| Media movement & sync orchestration | Pillar 3 |
| Delivery & acceptance workflows | Pillar 3 |
| External collaboration security model | Pillar 4 |
| Commercial scope binding to workflow states | Pillar 2/5 edge |
| Capacity & creator sustainability ops | Pillar 5 |
| Cost/portfolio transparency for tools/AI credits | Pillar 5 |
| Performance discipline as production workflow | Pillar 6 |
| Accessibility embedded in review/delivery | Pillar 6 |
| Enterprise brand + automation portfolio governance | Pillar 6 |
| Bounded extensibility / integration fabric | Definition 14 |
| Workspace, project, collaboration conceptual models | Definitions 4–6, 8 |

These are **product architecture territories**, not a build backlog.

## Out of platform (product OS boundary)

| Out | Rationale |
|-----|-----------|
| Pixel/timeline craft authoring monopoly | Creation stays in specialized tools (Sprint 2 landscape) |
| Being the only DAM/storage system | Federation assumed (Sprint 4) |
| General ERP/finance/payment processing | Commercial workflow emits events; finance external (Sprint 4) |
| HRIS / generic ITSM replacement | Not creative automation OS scope |
| Social platform algorithm optimization product | Creator boundary ops ≠ growth hacking |
| Unbounded public AI feature studio | AI only as internal assistance in workflows (Sprint 4) |
| Disconnected point products branded as separate suites | Violates one-OS design rule |

## Out of scope for this repository milestone / this sprint

Retained from `docs/PRODUCT_SCOPE.md` and Sprint 5 mission constraints:

| Category | Status |
|----------|--------|
| UI / frontend applications | Out |
| Backend services | Out |
| Public or internal APIs | Out |
| Authentication / identity implementation | Out |
| Databases / persistence | Out |
| Package installation / app scaffolding | Out |
| Feature modules as shipped code | Out |
| Wireframes / screen mock UI design | Out |

Sprint 5 delivers **product architecture documentation only**.

## Boundary tests (decision aid)

When evaluating a future proposal:

1. Does it strengthen orchestration, truth, ownership, or governed change of creative work automation?  
2. Does it keep craft tools as peers rather than forcing AAS to reinvent them?  
3. Does it remain one OS module—or sneak in as a disconnected tool?  
4. Does it respect progressive complexity for creators vs enterprises?  

If weak on these, it is out or deferred.
