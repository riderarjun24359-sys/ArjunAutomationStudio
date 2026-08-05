# Pre-Release Content Protection

**Solution ID:** `SOL-EXT-02`  
**Capability group:** [External Collaboration & Security](../../README.md)  
**Priority coverage:** P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 FM-P1-4; studio security requirements (case-backed); Frame.io forensic watermarking (Sprint 2)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Pre-release leaks destroy value. Content security for unreleased media is filmmaker **P1** with case-backed studio requirements.

**Mapped problem IDs:** FM-P1-4; XP-06 adjacency; EN external risk adjacency

## 2. Current industry workflow

NDAs + hope; watermarking on enterprise review tiers; air-gapped rooms for high security; uneven freelancer controls.

## 3. Why it is inefficient

Either over-constrains collaboration or under-protects; inconsistent application across vendors.

## 4. Ideal workflow

1) Classification of content sensitivity. 2) Controls scale with class (view-only → watermark → restricted facilities). 3) Review and transfer paths inherit class. 4) Incidents have forensic trail.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Security classifies; producers select allowed paths; reviewers accept constraints.

## 6. Background automation

Apply watermarks; block disallowed downloads; alert on anomalous access; retain forensic logs.

## 7. AI assistance (internal only)

Internal: detect likely sensitive unclassified packages from keywords/project tags—human confirms classification.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Secure collaboration without forcing all work into the highest-friction mode (progressive complexity).

## 9. Enterprise support

Studio-grade controls; contractual alignment with vendors.

## 10. Security

Core of this solution: classification, watermark, least privilege, forensics.

## 11. Scalability

Many titles/campaigns with mixed sensitivity.

## 12. Expected business impact

Reduced leak risk; ability to work with more vendors safely.

## 13. Expected user impact

Clear rules instead of ad-hoc fear; fewer “don’t send that” emergencies.

## 14. Success metrics

Policy coverage % of pre-release assets; anomalous access alerts actioned; leak incidents; friction complaints vs security incidents tradeoff.

## 15. Dependencies

SOL-EXT-01; SOL-MED-01; SOL-REV-01.

---

### Professions primarily affected

Filmmakers, enterprise media, agencies handling unreleased campaigns

### Related solutions

SOL-EXT-01, SOL-MED-01, SOL-REV-01
