# Primary User Journeys

**Sprint:** 5 — Definition (3)  
**Date:** 2026-08-05

## Purpose

Primary journeys describe how people move through the AAS OS. They are narrative compositions of Sprint 4 cross-cutting workflows and foundation personas—not UI click-paths.

## Persona lenses (foundation)

| Lens | Foundation role | Creative-ops analogs (Sprint 3) |
|------|-----------------|----------------------------------|
| Builder / Practitioner | Automation Builder | Editors, designers, motion, animators, photographers, creators building workflows & work |
| Operator / Reliability | Automation Operator | Post ops, producers, agency ops, DAM/ops leads keeping work flowing |
| Governor / CoE | Platform / CoE Lead (+ risk/compliance) | Enterprise creative ops, brand, security, portfolio owners |
| Domain / Client-facing | Process/Domain Owner (secondary) | Marketing leads, agency AMs, freelancers’ clients |

## Journey J1 — Campaign brief → multi-channel ship

**Sprint 4 spine:** Workflow A  
**Primary lenses:** Marketing builder + operator; brand governor  
**OS path:** Find approved masters → multi-stakeholder decisions → brand gates → variant orchestration → format QC/delivery → accessibility checks  
**Modules engaged:** Asset Continuum, Decision System, Control Plane, Ship System, Inclusive Quality  
**Problems relieved:** MT-P0-1/2/3, XP-01/03, EN-P0-2  

## Journey J2 — Agency engagement with freelancers

**Sprint 4 spine:** Workflow B  
**Primary lenses:** Agency operator; freelancer builder; security governor  
**OS path:** Time-bound external access → scoped commercial rounds → owned reviews → tenant-safe versions/assets → delivery without contamination  
**Modules engaged:** Collaboration Boundary, Commercial Boundaries, Decision System, Work Truth, Asset Continuum, Ship System  
**Problems relieved:** CA-P0-1/2/3, FL-P0-1/2/3, XP-02/06  

## Journey J3 — Film/TV post across locations and vendors

**Sprint 4 spine:** Workflow C  
**Primary lenses:** Filmmaker/post operator; vendor externals; security  
**OS path:** Prioritized media/dailies movement → pre-release protection → contextual review → vendor sync on pins → publish-consume integrity → format delivery  
**Modules engaged:** Production Logistics, Collaboration Boundary, Decision System, Work Truth, Ship System  
**Problems relieved:** FM-P0-1/2/3, FM-P1-4/5, AN publish integrity  

## Journey J4 — Creator sustainable publishing loop

**Sprint 4 spine:** Workflow D  
**Primary lenses:** Creator/builder; optional small-team operator  
**OS path:** Capacity-aware commitments → cadence/boundary ops → variant production → review without thrash → cost visibility  
**Modules engaged:** Human Sustainability Ops, Asset Continuum, Decision System, Cost Transparency  
**Problems relieved:** XP-04, YT/CC P0s, XP-05  

## Journey J5 — Enterprise creative automation control

**Sprint 4 spine:** Workflow E  
**Primary lenses:** CoE governor; builders; operators  
**OS path:** Portfolio visibility of automations/agents → bounded integrations → governed approvals → cost honesty → brand compliance at scale  
**Modules engaged:** Control Plane, Decision System, Cost Transparency, Extension Fabric  
**Problems relieved:** EN-P0-1/2/3, EN-P1-5; foundation builder/operator/governor tension  

## Journey J6 — Design → build handoff with integrity

**Derived from:** SOL-HAN-01 + SOL-REV-01 + SOL-VER-01 (not a separate Sprint 4 letter; profession DS-P0-1)  
**Primary lenses:** Designer builder; downstream builder/operator  
**OS path:** Declare handoff package → bind review to exact version IDs → consume only published pins → recover missing dependencies  
**Modules engaged:** Work Truth, Decision System, Handoff Integrity facet  
**Problems relieved:** DS-P0-1, DS-P1-3, MD-P1-4 facets  

## Journey J7 — Intake → accepted client delivery (photography / freelance-shaped)

**Derived from:** SOL-DEL-01 + SOL-COM-01 + SOL-REV-01  
**Primary lenses:** Photographer/freelancer builder; client domain owner  
**OS path:** Structured delivery workflow → revision/scope boundaries → owned feedback → acceptance as “done”  
**Modules engaged:** Ship System, Commercial Boundaries, Decision System  
**Problems relieved:** PH-P0-1/2, FL-P0-1/2/3  

## Journey principles (shared)

1. Every journey starts and ends with **ownership and state**, not with a tool switch.
2. Journeys may enter through different workspace contexts (campaign, show, client, creator channel) but share the same OS modules.
3. External parties participate through **Collaboration Boundary**, never as a parallel ungoverned product.
4. “Done” means **accepted / published-for-consume / delivery-QC passed**—not merely exported (Sprint 4 delivery stance).

## Non-journeys (explicit)

- Pixel-level craft authoring inside third-party NLEs/design apps (out of AAS authoring monopoly).
- Generic IT ticket workflows unrelated to creative automation orchestration.
- UI onboarding tours (implementation concern, not product architecture definition).
