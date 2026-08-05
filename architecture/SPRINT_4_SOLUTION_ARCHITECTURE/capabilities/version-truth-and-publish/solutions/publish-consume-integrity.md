# Publish–Consume Integrity

**Solution ID:** `SOL-VER-02`  
**Capability group:** [Version Truth & Publish](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 AN-P0-2, AN-P0-1, MD-P0-1; Digikore wrong-version farm waste; AE project chaos (Reported)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Downstream departments and render farms consume stale or wrong publishes; motion projects become unrevisable due to chaos. Wrong-version farm waste is animator **P0**.

**Mapped problem IDs:** AN-P0-2; AN-P0-1; MD-P0-1; MD-P0-2 (revision control facet); AN frustration broken references

## 2. Current industry workflow

Manual publishes to shared storage; tribal naming; Collect Files / path hacks; farm pulls latest folder by convention that drifts.

## 3. Why it is inefficient

Wasted GPU/hours; continuity breaks; revision time spent hunting precomps instead of changing controllers.

## 4. Ideal workflow

1) Explicit publish event with dependency manifest. 2) Consumers pin to publish IDs. 3) Farms/jobs resolve only pinned publishes. 4) Invalidation and rebuild are intentional. 5) Project structure conventions are validated before review, not after crisis.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Lead/TD publishes; artists consume pins; supervisors refuse reviews against unpinned tips.

## 6. Background automation

Validate manifests; quarantine broken references; queue rebuilds on intentional pin bumps; reject farm jobs with unresolved pins.

## 7. AI assistance (internal only)

Internal: detect likely missing dependencies before publish; summarize what changed between publishes for supervisors.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Edit/VFX/sound consume coordinated publishes (links to SOL-MED-02).

## 9. Enterprise support

Site/plugin consistency policies (AN-P1 plugin skew adjacency); audit of farm consumption.

## 10. Security

Publish endpoints authenticated; prevent untrusted path injection into farm contexts.

## 11. Scalability

Global farms and multi-site studios with consistent pin semantics.

## 12. Expected business impact

Lower compute waste; fewer schedule slips from redo; predictable revision economics.

## 13. Expected user impact

Artists revise via controlled parameters; TDs trust farm inputs.

## 14. Success metrics

Wrong-version render rate; mean time from note to successful republish; broken-reference open failures; % farm jobs with valid pin manifests.

## 15. Dependencies

SOL-VER-01; SOL-PERF-01 (queue discipline); SOL-HAN-02.

---

### Professions primarily affected

Animators, motion designers, filmmakers (post), VFX-adjacent vendors

### Related solutions

SOL-VER-01, SOL-MED-01, SOL-HAN-02
