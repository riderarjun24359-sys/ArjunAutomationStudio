# Time-Bound External Access & Offboarding

**Solution ID:** `SOL-EXT-01`  
**Capability group:** [External Collaboration & Security](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-06, CA-P0-3, EN-P1-4, FL-P1-5; Upwork Enterprise security posture; DAM agency access themes  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Speed needs outsiders; risk needs least privilege and offboarding. Freelancer access sprawl is agency **P0**. External partner risk is enterprise **P1**. Freelancers face IP/security exposure on marketplaces & AI tools.

**Mapped problem IDs:** XP-06; CA-P0-3; EN-P1-4; FL-P1-5; FM vendor access adjacency

## 2. Current industry workflow

Shared passwords; lingering Drive access; perpetual review links; marketplace defaults that may train on content (Terms.Law AI opt-out themes).

## 3. Why it is inefficient

Security incidents; brand contamination; emergency access audits; freelancers blocked waiting for credentials then over-permissioned.

## 4. Ideal workflow

1) External identities are first-class with expiry. 2) Access scoped to job/package. 3) Offboarding is automatic at wrap/payment close. 4) AI/image-training and download policies are explicit per engagement. 5) Access requests are owned and time-boxed.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Producers grant scoped access; security/IT defines policy; freelancers accept terms; governors audit lingering access.

## 6. Background automation

Expiry enforcement; access reviews; anomaly alerts (bulk download); auto-revoke on project close.

## 7. AI assistance (internal only)

Internal: flag unusual access patterns; suggest over-permissioned shares—no auto-grant of broader access.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

External collaboration becomes safe-by-default so teams stop bypassing process.

## 9. Enterprise support

SSO/guest patterns; vendor risk tiers; alignment with foundation security-by-design principle (E3 direction).

## 10. Security

Least privilege; just-in-time access; watermarking; logging; AI training opt-out enforcement where contractually required.

## 11. Scalability

Hundreds of temporary collaborators across clients without access debt.

## 12. Expected business impact

Lower breach/contamination risk; faster safe onboarding of freelancers.

## 13. Expected user impact

Freelancers get unblocked quickly with clear boundaries; agencies sleep better at wrap.

## 14. Success metrics

Lingering-access count; mean time to revoke; over-permission incidents; external onboarding time; policy acknowledgment rate.

## 15. Dependencies

Identity model; SOL-REV-01 share surfaces; SOL-COM-01 engagement close events.

---

### Professions primarily affected

Agencies, enterprise creative, freelancers, filmmakers (vendors)

### Related solutions

SOL-EXT-02, SOL-REV-01, SOL-MED-02, SOL-GOV-02
