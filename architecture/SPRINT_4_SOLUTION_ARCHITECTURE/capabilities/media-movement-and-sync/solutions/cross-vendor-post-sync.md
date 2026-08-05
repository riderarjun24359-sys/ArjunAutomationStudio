# Cross-Vendor Post-Production Sync

**Solution ID:** `SOL-MED-02`  
**Capability group:** [Media Movement & Sync](../../README.md)  
**Priority coverage:** P0  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 FM-P0-3; split geography post cases; LucidLink/pipeline remote patterns  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Edit, VFX, and sound vendors work in split geographies with sync and decision lag. Multi-vendor sync is filmmaker **P0**.

**Mapped problem IDs:** FM-P0-3; AN-P0-3; FM notes across continents; AN unclear note ownership (P1 adjacency)

## 2. Current industry workflow

Periodic package drops; conflicting note channels; time-zone decision lag; each vendor’s MAM/NLE island.

## 3. Why it is inefficient

Integration rework; waiting on notes across continents; unclear which vendor owns which change.

## 4. Ideal workflow

1) Shared package cadence with owned change lists. 2) Vendor-scoped workspaces consume pinned publishes. 3) Notes route to accountable craft owners. 4) Sync meetings are exception handling, not the default transport of truth.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Post supervisor orchestrates; vendor leads confirm package receipt; decision owners close cross-vendor conflicts.

## 6. Background automation

Package assembly; receipt ACK; drift detection between vendor pins; escalate silent vendors.

## 7. AI assistance (internal only)

Internal: summarize cross-vendor delta; detect conflicting notes on same shot; suggest owners from department tags.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

First-class external vendors with time-bound access (SOL-EXT-01).

## 9. Enterprise support

NDA-bound vendor tenancy; production security tiers.

## 10. Security

Vendor least privilege; watermarked review media; offboarding at wrap.

## 11. Scalability

Many concurrent vendors per show; multi-show facilities.

## 12. Expected business impact

Fewer schedule slips from vendor thrash; clearer accountability in outsourced post.

## 13. Expected user impact

Editors/VFX/sound spend less time reconciling packages manually.

## 14. Success metrics

Package turnaround; cross-vendor conflict rate; mean decision lag across time zones; % notes with craft owner.

## 15. Dependencies

SOL-MED-01; SOL-REV-01; SOL-VER-02; SOL-EXT-01.

---

### Professions primarily affected

Filmmakers, animators, agency/vendor post networks

### Related solutions

SOL-MED-01, SOL-REV-01, SOL-VER-02, SOL-EXT-01
