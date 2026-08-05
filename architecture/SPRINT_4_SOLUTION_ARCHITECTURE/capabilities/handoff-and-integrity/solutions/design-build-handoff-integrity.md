# Design–Build Handoff Integrity

**Solution ID:** `SOL-HAN-01`  
**Capability group:** [Handoff & Integrity](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 DS-P0-1; Sprint 2 Figma Dev Mode value + ongoing CSS/cleanup complaints; stakeholder drive-by notes  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Design–dev and stakeholder handoff friction is designer **P0**. Spec drift and “final” feedback after handoff destroy schedules.

**Mapped problem IDs:** DS-P0-1; DS frustrations final-after-handoff / spec drift; DS-P1-3 library ownership; XP-01 adjacency

## 2. Current industry workflow

Figma share links; Dev Mode; screenshots in tickets; Slack drive-bys; engineering interprets CSS; design system ownership unclear.

## 3. Why it is inefficient

Rework after “handoff done”; inconsistent builds; orphan components; seat economics fights over who needs access (DS-P1-4 adjacency).

## 4. Ideal workflow

1) Handoff is a versioned package with acceptance criteria. 2) Stakeholder feedback after handoff re-enters review workflow (SOL-REV-01), not side channels. 3) Design system ownership is explicit. 4) Engineering acknowledges consume pin. 5) Drift is tracked as change, not blame.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Designers publish handoff; engineers accept; PMs own late stakeholder requests as scope; design system owners govern libraries.

## 6. Background automation

Handoff checklist validation; notify on post-handoff comments; detect unowned components **(Assumption)**.

## 7. AI assistance (internal only)

Internal: summarize design deltas between versions for engineers; flag likely incomplete specs—human confirms.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Design, product, eng, and stakeholders share one handoff truth.

## 9. Enterprise support

Design system governance at scale; role-appropriate seats.

## 10. Security

External agency access time-bound (SOL-EXT-01); protect unreleased UX.

## 11. Scalability

Large design systems and multi-squad consumption.

## 12. Expected business impact

Faster build with less rework; stronger system reuse.

## 13. Expected user impact

Designers less burned by late drive-bys; engineers less guesswork.

## 14. Success metrics

Post-handoff change rate; time design→accepted build; orphan component count; % handoffs with acceptance ACK.

## 15. Dependencies

SOL-REV-01; SOL-VER-01; SOL-GOV-01; SOL-EXT-01.

---

### Professions primarily affected

Designers, product/marketing design, engineering stakeholders, agencies

### Related solutions

SOL-REV-01, SOL-VER-01, SOL-GOV-01
