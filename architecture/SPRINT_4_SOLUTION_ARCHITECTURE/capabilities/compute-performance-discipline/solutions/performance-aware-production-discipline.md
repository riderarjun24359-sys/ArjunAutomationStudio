# Performance-Aware Production Discipline

**Solution ID:** `SOL-PERF-01`  
**Capability group:** [Compute & Performance Discipline](../../README.md)  
**Priority coverage:** P1 / P0 (motion)  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-07; Sprint 2 Premiere/Figma/AE weaknesses; MD-P0-3; VE-P1-4; DS-P1-2; AN render wait  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Heavy creative software performance is part of the job. Motion preview/render drag is **P0**; editors/designers hit large-timeline/file lag (**P1**). Hardware/proxy discipline is not IT trivia.

**Mapped problem IDs:** XP-07; MD-P0-3; VE-P1-4; DS-P1-2; AN-P0-2 facet; AN waiting on playblasts; MD simultaneous edit collisions P1

## 2. Current industry workflow

Local hero machines; ad-hoc proxies; RAM preview failures; farm queues opaque; Figma large-file lag themes.

## 3. Why it is inefficient

Idle craft waiting on previews/renders; crashes; thrash from simultaneous file collisions (AE not multiplayer).

## 4. Ideal workflow

1) Proxy/performance profiles are standard for media classes. 2) Preview/render/farm jobs are owned queues with visibility. 3) Collaboration patterns avoid unsafe simultaneous writes. 4) Performance incidents feed back into project hygiene (comps, libraries).

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Artists follow proxy discipline; TDs tune profiles; producers accept proxy review when masters pending.

## 6. Background automation

Proxy generation; queue scheduling; health checks; reject jobs missing pins (with SOL-VER-02); alert on pathological project size.

## 7. AI assistance (internal only)

Internal: detect comps/timelines likely to thrash; suggest proxy/profile changes—human applies.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Checkout/lock patterns for non-multiplayer DCCs; clear who may mutate heavy projects.

## 9. Enterprise support

Fleet/GPU pool management; cost of compute tied to SOL-COST-01.

## 10. Security

Secure render workers; no untrusted plugins on farm images (plugin skew adjacency).

## 11. Scalability

Burst renders across global farms; large design systems.

## 12. Expected business impact

Higher utilization of craft hours; less schedule slip from compute waits.

## 13. Expected user impact

Fewer unusable previews; clearer wait expectations.

## 14. Success metrics

Preview success rate; median render wait; crash rate on large projects; % sessions on correct proxy profile; collision/overwrite incidents.

## 15. Dependencies

SOL-VER-02; SOL-MED-01; SOL-COST-01; SOL-HAN-02.

---

### Professions primarily affected

Editors, motion designers, designers, animators, filmmakers

### Related solutions

SOL-VER-02, SOL-MED-01, SOL-HAN-02
