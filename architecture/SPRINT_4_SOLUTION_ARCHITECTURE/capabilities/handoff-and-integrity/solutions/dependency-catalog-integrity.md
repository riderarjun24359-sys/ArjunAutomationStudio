# Dependency & Catalog Integrity

**Solution ID:** `SOL-HAN-02`  
**Capability group:** [Handoff & Integrity](../../README.md)  
**Priority coverage:** P1 / P0 adjacency  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 MD-P1-4, PH-P1-3, AN-P1-5; Collect Files failures; Lightroom catalog/backup guidance; DCC pipeline learning curve  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Missing fonts/plugins break motion handoffs; catalog/backup integrity risks photos; pipeline tooling depth slows animators. Integrity of dependencies is a silent schedule killer.

**Mapped problem IDs:** MD-P1-4; PH-P1-3; AN-P1-5; AN plugin/DCC skew P1; MD plugin license mismatches; PH catalog corruption

## 2. Current industry workflow

Collect Files hope; plugin license mismatches on farm; 3-2-1 backup advice inconsistently applied; steep Maya/Blender/pipeline glue learning.

## 3. Why it is inefficient

Cold-open failures; lost catalogs; farm breaks; knowledge concentrated in few TDs.

## 4. Ideal workflow

1) Dependency manifests travel with projects. 2) Environment compatibility is checked before handoff/render. 3) Catalog/backup health is observable. 4) Pipeline complexity is progressive with safe templates. 5) License/plugin skew is detected early.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Authors declare deps; TDs maintain environment images; photographers verify backup; mentors review pipeline onboarding.

## 6. Background automation

Manifest validation; backup verification jobs; environment drift alerts; block farm on skew.

## 7. AI assistance (internal only)

Internal: explain missing dependency errors in plain language; suggest remediation steps—no opaque auto-install of untrusted plugins.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Handoffs between freelancers and studios include environment contracts.

## 9. Enterprise support

Standard images for sites/farms; backup compliance evidence.

## 10. Security

Trusted plugin sources; backup encryption; prevent path traversal in collects.

## 11. Scalability

Multi-site consistency; large catalogs.

## 12. Expected business impact

Fewer lost-day incidents; faster onboarding; lower farm failure cost.

## 13. Expected user impact

Cold-open success; confidence backups are real; less pipeline fear.

## 14. Success metrics

Cold-open success rate; backup verification pass rate; farm fail due to env skew; time-to-first-successful publish for new artists.

## 15. Dependencies

SOL-VER-02; SOL-PERF-01; SOL-EXT-01 for freelancer envs.

---

### Professions primarily affected

Motion designers, photographers, animators, editors (media dependencies)

### Related solutions

SOL-VER-02, SOL-PERF-01, SOL-DEL-01
