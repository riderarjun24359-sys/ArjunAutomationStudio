# Product Pillars

**Sprint:** 5 — Definition (2)  
**Date:** 2026-08-05

## Purpose

Pillars are the durable product commitments of the AAS operating system. They group Sprint 4 capability groups into a coherent platform story without becoming a feature backlog.

## The six pillars

### Pillar 1 — Work Truth & Integrity

**Promise:** There is one inspectable answer to “what is current, what was approved, what was consumed, and what was handed off.”

**Absorbs Sprint 4 groups:** Version Truth & Publish; Handoff & Integrity  
**Primary solutions:** SOL-VER-01, SOL-VER-02, SOL-HAN-01, SOL-HAN-02  
**Grounding:** XP-02; animator/agency/editor version chaos; designer handoff; dependency/catalog integrity.

### Pillar 2 — Decision Orchestration

**Promise:** Creative and operational decisions are owned, contextual, time-bound, and bound to commercial/scope reality when relevant.

**Absorbs Sprint 4 groups:** Review & Approval Orchestration; Commercial Scope Boundaries  
**Primary solutions:** SOL-REV-01, SOL-REV-02, SOL-COM-01  
**Grounding:** XP-01; agency/marketing multi-stakeholder latency; freelancer unpaid revision thrash.

### Pillar 3 — Asset-to-Delivery Continuum

**Promise:** Finding masters, producing governed variants, moving media, and achieving accepted delivery are one continuum—not disconnected tools.

**Absorbs Sprint 4 groups:** Asset Lifecycle & Variants; Media Movement & Sync; Delivery & Handoff Pipelines  
**Primary solutions:** SOL-AST-01, SOL-AST-02, SOL-MED-01, SOL-MED-02, SOL-DEL-01, SOL-DEL-02  
**Grounding:** XP-03; FM media/dailies/vendor sync; photographer handoff; Extreme Reach-style format prep themes.

### Pillar 4 — Trusted Collaboration Boundaries

**Promise:** Speed with outsiders (clients, freelancers, vendors) coexists with least privilege, expiry, offboarding, and pre-release protection.

**Absorbs Sprint 4 groups:** External Collaboration & Security  
**Primary solutions:** SOL-EXT-01, SOL-EXT-02  
**Grounding:** XP-06; agency freelancer access P0; filmmaker pre-release security; enterprise partner risk.

### Pillar 5 — Sustainable Human Operations

**Promise:** Human capacity, creator cadence boundaries, and cost honesty are operational constraints inside the OS—not afterthoughts.

**Absorbs Sprint 4 groups:** Capacity & Sustainability; Cost & Portfolio Transparency  
**Primary solutions:** SOL-CAP-01, SOL-CAP-02, SOL-COST-01  
**Grounding:** XP-04 burnout; YouTuber/creator load; XP-05 credit/tool unpredictability; marketing resource constraints.

### Pillar 6 — Enterprise Control & Inclusive Quality

**Promise:** Brand compliance, automation portfolio governance, bounded integrations, production performance discipline, and accessibility are part of the same control plane.

**Absorbs Sprint 4 groups:** Enterprise Governance & Brand; Compute & Performance Discipline; Accessibility & Inclusive Production  
**Primary solutions:** SOL-GOV-01, SOL-GOV-02, SOL-GOV-03, SOL-PERF-01, SOL-A11Y-01  
**Grounding:** EN-P0 governance/brand/tool sprawl; XP-07 performance; XP-08 accessibility; shadow automation risk.

## Pillar relationships (one OS)

```
                    ┌─────────────────────────┐
                    │ Enterprise Control &    │
                    │ Inclusive Quality (P6)  │
                    └───────────┬─────────────┘
                                │ policy / brand / portfolio / a11y / perf
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
┌───────────────┐     ┌─────────────────┐     ┌──────────────────┐
│ Decision      │────▶│ Work Truth &    │◀────│ Trusted Collab   │
│ Orchestration │     │ Integrity (P1)  │     │ Boundaries (P4)  │
│ (P2)          │     └────────┬────────┘     └──────────────────┘
└───────┬───────┘              │
        │                      ▼
        │             ┌────────────────────┐
        └────────────▶│ Asset-to-Delivery  │
                      │ Continuum (P3)     │
                      └─────────┬──────────┘
                                │
                      ┌─────────▼──────────┐
                      │ Sustainable Human  │
                      │ Operations (P5)    │
                      └────────────────────┘
```

Capacity and cost (P5) observe wait/craft signals from decisions and logistics; they do not replace version truth (Sprint 4 dependency rule retained).

## Pillars vs modules

Pillars are **commitments**. [CORE_PRODUCT_MODULES.md](./CORE_PRODUCT_MODULES.md) are the **subsystems** that implement those commitments as one OS. Pillars must not be marketed or built as separate products.
