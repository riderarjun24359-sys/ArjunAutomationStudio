# Multi-Stakeholder Decision Routing

**Solution ID:** `SOL-REV-02`  
**Capability group:** [Review & Approval Orchestration](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-01, MT-P0-3, EN-P0-1; Fieldtrip multi-stakeholder layers; Demand Metric/Sheet review correlation  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Large brands and enterprises stack legal, brand, product, and executive approvers without clear sequence or RACI. Governance vs speed tension is enterprise **P0** (EN-P0-1). Marketing multi-stakeholder approval latency is **P0** (MT-P0-3).

**Mapped problem IDs:** XP-01; MT-P0-3; EN-P0-1; EN-frustration approval RACI; CA-P0-2 (client+internal layers)

## 2. Current industry workflow

Serial email chains or ad-hoc Slack tags; parallel conflicting feedback; “rogue” teams bypass brand (enterprise Reported). Some PM tools (Sprint 2: ClickUp/Notion) track tasks but not creative decision semantics.

## 3. Why it is inefficient

Unclear who can approve blocks shipping; parallel contradictory notes force thrash; bypass creates compliance risk; ticket queues feel opaque to creative as a shared service.

## 4. Ideal workflow

1) Map decision stages (craft → brand → legal → executive) with explicit required/optional roles. 2) Route packages only to current stage owners. 3) Parallelize independent checks; serialize dependent ones. 4) Capture conflicts for a single resolver. 5) Record policy exceptions with owner + expiry. 6) Surface wait-state honestly to leadership.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Stage owners decide; resolver mediates conflicts; CoE/governance defines default RACI; creators see why they are waiting.

## 6. Background automation

Stage advancement; conflict detection; SLA clocks per stage; escalation to backup owners; exception expiry reminders.

## 7. AI assistance (internal only)

Internal: propose stage routing from content type/risk tags; summarize conflicts across stakeholders; flag packages stuck longer than cohort baselines.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Cross-functional stakeholders collaborate without flooding craft channels; agencies participate as stage participants under client tenancy.

## 9. Enterprise support

Policy packs by content risk; audit of stage skips; alignment with mission tension: builders vs operators vs governors.

## 10. Security

Stage-gated visibility of sensitive pre-release assets; legal hold on packages under review.

## 11. Scalability

Hundreds of brands/campaigns with shared stage libraries; local overrides without forking the whole model.

## 12. Expected business impact

Faster compliant launches; fewer brand/legal incidents; leadership confidence to scale content volume.

## 13. Expected user impact

Marketers and enterprise creatives know the next decision owner; less thrash from simultaneous contradictory feedback.

## 14. Success metrics

Stage dwell time; conflict rate; exception rate; % packages with complete RACI; governance-caused delay vs craft delay split.

## 15. Dependencies

SOL-REV-01; SOL-GOV-01; brand policy metadata from SOL-GOV-01.

---

### Professions primarily affected

Marketing teams, enterprise creative, creative agencies

### Related solutions

SOL-REV-01, SOL-GOV-01, SOL-GOV-02
