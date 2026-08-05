# Client Delivery & Handoff Workflow

**Solution ID:** `SOL-DEL-01`  
**Capability group:** [Delivery & Handoff Pipelines](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 PH-P0-1/2, PH-P1-4; HoneyBook 2026: 95% manual handoff; 55.5% manual gallery email; 51.1% CRM copy-paste  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Post-shoot client handoff is still overwhelmingly manual (HoneyBook: 95%). Culling/gallery prep consumes days. Client communication lag delays cashflow (ghosting on selects).

**Mapped problem IDs:** PH-P0-1; PH-P0-2; PH-P1-4; PH frustrations copy-paste/email/galleries; FL-P0-3 (client asset/feedback delays); CA delivery adjacency

## 2. Current industry workflow

Cull in Lightroom → build gallery in host → copy-paste client data from CRM → email links → chase selects → deliver finals. Few fully integrated stacks (5.2% per HoneyBook).

## 3. Why it is inefficient

30–60 min handoff admin per client; repeated gallery rebuilds (44.2%); delayed selects stall archive and payment.

## 4. Ideal workflow

1) Job record carries client identity end-to-end. 2) Cull → proof gallery → select → final delivery is one owned pipeline. 3) Client actions (view/select/approve) are timed workflow states. 4) Manual copy-paste between CRM and gallery is eliminated as a normal path.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Photographer/retoucher QC cull and finals; client selects/approves; studio coordinator chases stalled clients with structured nudges.

## 6. Background automation

Gallery provision; expiry reminders; select lock; final pack assembly; invoice trigger adjacency (SOL-COM-01); backup verification hooks (SOL-HAN-02).

## 7. AI assistance (internal only)

Internal: culling assistants propose rejects/selects for human confirmation; blur/eye-closed flags; no silent deletion of client-critical frames.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Second shooters/retouchers work inside the same job pipeline; clients get a simple select experience.

## 9. Enterprise support

Studio chains with brand templates; role seats for associates.

## 10. Security

Private galleries; expiry; download controls; client data minimization.

## 11. Scalability

Peak wedding/event seasons without linear admin growth.

## 12. Expected business impact

Faster cash conversion; less unpaid admin; higher client NPS on delivery experience.

## 13. Expected user impact

Photographers reclaim hours from copy-paste and gallery rebuilds.

## 14. Success metrics

Handoff admin minutes/job; % jobs with zero CRM↔gallery copy-paste; select turnaround; gallery rebuild rate; delivery SLA hit rate.

## 15. Dependencies

SOL-COM-01; SOL-HAN-02; SOL-AST-01.

---

### Professions primarily affected

Photographers, freelancers, agencies (client delivery)

### Related solutions

SOL-COM-01, SOL-AST-01, SOL-REV-01
