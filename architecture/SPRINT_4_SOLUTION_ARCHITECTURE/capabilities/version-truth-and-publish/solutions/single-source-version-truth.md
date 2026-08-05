# Single-Source Version Truth

**Solution ID:** `SOL-VER-01`  
**Capability group:** [Version Truth & Publish](../../README.md)  
**Priority coverage:** P0  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-02; Demand Metric/Sheet SSOT gap; DAM agency final_FINAL culture; Digikore/LucidLink VFX themes  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Parallel copies diverge; “approved” is ambiguous; wrong cut/publish ships. Cross-cutting **P0** XP-02. Agencies face multi-client contamination risk; animators work from stale publishes; designers struggle with library governance at scale.

**Mapped problem IDs:** XP-02; VE-P0-2; CA-P0-1; AN-P0-1; AN-P1-4; DS-P1-3; MD-P0-1 (chaos facet)

## 2. Current industry workflow

Filename conventions (`final_FINAL_v7`), shared drives, chat attachments, occasional DAM/MAM. Review tools stack versions (Frame.io) but SSOT often not organizationally enforced across craft apps.

## 3. Why it is inefficient

Rework from wrong versions; trust damage when wrong brand asset ships; farm/render waste (AN-P0-2 adjacency); non-billable search time.

## 4. Ideal workflow

1) Every work unit has one canonical version lineage. 2) “Approved” is a state on a version, not a filename. 3) Client/brand partitions prevent contamination. 4) Consumers pull only published pins. 5) Supersession is explicit and inspectable.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Publishers declare versions; approvers bind approval to a version ID; consumers confirm pin before use; governors audit lineage.

## 6. Background automation

Detect duplicate uncontrolled copies **(Assumption: detection signals)**; block silent overwrite of approved pins; notify dependents of supersession.

## 7. AI assistance (internal only)

Internal: suggest likely duplicate lineages; warn when a deliverable references a non-approved tip; summarize lineage for audits.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Shared language of version IDs across craft, client, and vendor; no parallel “truth” in email attachments for official deliverables.

## 9. Enterprise support

Multi-tenant brand isolation; retention policies; merge/permission governance for design libraries (DS-P1-3).

## 10. Security

Prevent cross-client bleed; control who can mutate approved pins; forensic trail of publish events.

## 11. Scalability

Lineage graphs across long productions and many clients without forcing artists into heavy ceremony for drafts.

## 12. Expected business impact

Lower brand incident risk; less wasted render/edit; higher client trust.

## 13. Expected user impact

Confidence that the open file is the right one; fewer emergency recoveries.

## 14. Success metrics

% deliverables tied to approved version IDs; wrong-version incident rate; time-to-locate approved asset; cross-client contamination incidents (target: zero).

## 15. Dependencies

Review binding (SOL-REV-01); asset tenancy (SOL-AST-01); publish integrity (SOL-VER-02).

---

### Professions primarily affected

Video editors, animators, agencies, designers, motion designers, photographers (shared)

### Related solutions

SOL-VER-02, SOL-AST-01, SOL-HAN-02
