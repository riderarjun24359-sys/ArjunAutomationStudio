# Format-Spec Delivery & QC

**Solution ID:** `SOL-DEL-02`  
**Capability group:** [Delivery & Handoff Pipelines](../../README.md)  
**Priority coverage:** P1 (with P0 adjacency via XP-03/VE export)  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 VE-P1-5, FM-P1-5, MD-P1-5; Extreme Reach 93%; distributor QC surprises (Reported)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Multi-format export/delivery rework and deliverable explosion cause late QC failures. Spec sheet surprises hit filmmakers; motion designers re-render for social formats.

**Mapped problem IDs:** VE-P1-5; FM-P1-5; MD-P1-5; FM-P1 spec sheet surprises; MT partner format issues

## 2. Current industry workflow

Manual export presets; tribal QC checklists; last-minute platform reject; 1000+ deliverables examples on large film programs.

## 3. Why it is inefficient

Rework after “done”; partner late/off-format; deadline risk; burnout spike at delivery.

## 4. Ideal workflow

1) Delivery specs are first-class profiles. 2) Export jobs validate against specs before handoff. 3) QC checklist is executable, not a PDF hope. 4) Failures return to craft with precise defects. 5) Final delivery pack is version-pinned.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Finishing owners define specs; editors fix failures; QC reviewers confirm exceptions.

## 6. Background automation

Spec validation; pack assembly; checksum; captions/loudness presence checks; retry; delivery receipt ACK.

## 7. AI assistance (internal only)

Internal: classify QC failure likely cause; suggest closest matching preset—human confirms before re-export.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Distributors/platforms as external profile sources **(Assumption: profile maintenance model)**; agencies share client spec libraries.

## 9. Enterprise support

Regulated delivery retention; audit of what shipped.

## 10. Security

Secure delivery channels; prevent premature public upload of unreleased packs.

## 11. Scalability

High deliverable counts per title/campaign.

## 12. Expected business impact

Fewer rejected deliveries; predictable finishing cost.

## 13. Expected user impact

Editors/finishers stop discovering spec fails at the worst moment.

## 14. Success metrics

First-pass delivery acceptance; QC defect density; re-export cycles; time from picture lock to accepted pack.

## 15. Dependencies

SOL-AST-02; SOL-VER-01; SOL-A11Y-01.

---

### Professions primarily affected

Video editors, filmmakers, motion designers, marketing/agency video ops

### Related solutions

SOL-AST-02, SOL-A11Y-01, SOL-VER-01
