# Sprint 4 → Product Modules Map

**Sprint:** 5  
**Date:** 2026-08-05

## Purpose

Traceability from Sprint 4 capability groups and 23 workflow solutions into Sprint 5 Core Product Modules. No new solutions invented.

## Capability groups → modules / pillars

| # | Sprint 4 capability group | Solutions | Module(s) | Pillar |
|---|---------------------------|-----------|-----------|--------|
| 1 | Review & Approval Orchestration | SOL-REV-01, SOL-REV-02 | M3 Decision System | Decision Orchestration |
| 2 | Version Truth & Publish | SOL-VER-01, SOL-VER-02 | M1 Work Truth System | Work Truth & Integrity |
| 3 | Asset Lifecycle & Variants | SOL-AST-01, SOL-AST-02 | M5 Asset Continuum | Asset-to-Delivery Continuum |
| 4 | Media Movement & Sync | SOL-MED-01, SOL-MED-02 | M6 Production Logistics | Asset-to-Delivery Continuum |
| 5 | Delivery & Handoff Pipelines | SOL-DEL-01, SOL-DEL-02 | M7 Ship System | Asset-to-Delivery Continuum |
| 6 | External Collaboration & Security | SOL-EXT-01, SOL-EXT-02 | M8 Collaboration Boundary | Trusted Collaboration Boundaries |
| 7 | Commercial Scope Boundaries | SOL-COM-01 | M4 Commercial Boundaries | Decision Orchestration |
| 8 | Capacity & Sustainability | SOL-CAP-01, SOL-CAP-02 | M9 Human Sustainability Ops | Sustainable Human Operations |
| 9 | Cost & Portfolio Transparency | SOL-COST-01 | M10 Cost Transparency | Sustainable Human Operations |
| 10 | Compute & Performance Discipline | SOL-PERF-01 | M6 Production Logistics | Enterprise Control & Inclusive Quality (perf) + Continuum ops |
| 11 | Accessibility & Inclusive Production | SOL-A11Y-01 | M12 Inclusive Quality | Enterprise Control & Inclusive Quality |
| 12 | Enterprise Governance & Brand | SOL-GOV-01, SOL-GOV-02, SOL-GOV-03 | M11 Control Plane (+ M13 for GOV-03 fabric) | Enterprise Control & Inclusive Quality |
| 13 | Handoff & Integrity | SOL-HAN-01, SOL-HAN-02 | M2 Handoff Integrity | Work Truth & Integrity |

**Kernel:** M0 Studio Kernel underpins all groups (Sprint 4 foundational dependency: identity & ownership).

## Solution → module index (23/23)

| Solution ID | Title (short) | Module |
|-------------|---------------|--------|
| SOL-REV-01 | Owned timestamped review cycle | M3 |
| SOL-REV-02 | Multi-stakeholder decision routing | M3 |
| SOL-VER-01 | Single-source version truth | M1 |
| SOL-VER-02 | Publish–consume integrity | M1 |
| SOL-AST-01 | Governed asset findability | M5 |
| SOL-AST-02 | Multi-channel variant orchestration | M5 |
| SOL-MED-01 | Large media movement and dailies | M6 |
| SOL-MED-02 | Cross-vendor post sync | M6 |
| SOL-DEL-01 | Client delivery handoff workflow | M7 |
| SOL-DEL-02 | Format-spec delivery QC | M7 |
| SOL-EXT-01 | Time-bound external access | M8 |
| SOL-EXT-02 | Pre-release content protection | M8 |
| SOL-COM-01 | Revision/scope commercial boundaries | M4 |
| SOL-CAP-01 | Capacity-aware workload orchestration | M9 |
| SOL-CAP-02 | Creator cadence boundary ops | M9 |
| SOL-COST-01 | Tool/AI cost visibility | M10 |
| SOL-PERF-01 | Performance-aware production discipline | M6 |
| SOL-A11Y-01 | Accessibility in creative workflows | M12 |
| SOL-GOV-01 | Brand compliance at scale | M11 |
| SOL-GOV-02 | Governed automation portfolio | M11 |
| SOL-GOV-03 | Tool integration boundary management | M11 + M13 |
| SOL-HAN-01 | Design–build handoff integrity | M2 |
| SOL-HAN-02 | Dependency/catalog integrity | M2 |

## Cross-cutting workflows → modules

| Sprint 4 workflow | Primary modules |
|-------------------|-----------------|
| A Campaign → multi-channel ship | M5, M3, M11, M7, M12 (via AST/REV/GOV/DEL/A11Y) |
| B Agency + freelancers | M8, M4, M3, M1, M5, M7 |
| C Film/TV post | M6, M8, M3, M1, M7 |
| D Creator sustainable loop | M9, M5, M3, M10 |
| E Enterprise automation control | M11, M13, M3, M10 |

## Dependency spine → modules

| Sprint 4 foundational dependency | Module |
|----------------------------------|--------|
| Identity & ownership model | M0 |
| Version identity (SOL-VER-01) | M1 |
| External access (SOL-EXT-01) | M8 |
| Capacity accounting (SOL-CAP-01) | M9 |

## Completeness

- Capability groups mapped: **13/13**  
- Solutions mapped: **23/23**  
- No solution left as a disconnected tool  
