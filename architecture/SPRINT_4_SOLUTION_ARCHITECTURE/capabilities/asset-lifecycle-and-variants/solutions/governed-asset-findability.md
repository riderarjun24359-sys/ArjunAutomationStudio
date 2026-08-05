# Governed Asset Findability

**Solution ID:** `SOL-AST-01`  
**Capability group:** [Asset Lifecycle & Variants](../../README.md)  
**Priority coverage:** P0 / P1  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-03; Cloudinary DAM Survey 51% resources / 57% multi-DAM; agency search waste (Reported)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Teams cannot find the right approved asset quickly; 51% cite management resources as barrier (Cloudinary); agencies burn non-billable search time; enterprises recreate assets (Widen/OmniBound secondary: 46% waste theme).

**Mapped problem IDs:** XP-03 (findability); MT-P0-1 facet finding assets; MT-P1-5; CA-P1-4; CA-P0-1 (contamination); DS-P1-5 recreation

## 2. Current industry workflow

Multiple DAMs/drives (57% use 2–3 DAMs); tribal folder knowledge; chat “send me the logo”; brand portals that drift from working files.

## 3. Why it is inefficient

Calendar slip from search; duplicate creation; wrong-asset risk; integration debt across DAMs (MT-P1-5, EN-P0-3).

## 4. Ideal workflow

1) Canonical asset registry with brand/client tenancy. 2) Search by intent (campaign, rights, channel, approval state)—not only filename. 3) Working copies link to registry IDs. 4) Multi-DAM reality accepted via bounded federation, not fake single-tool monopoly **(Assumption)**.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Librarians/producers curate metadata; creators deposit with required fields; requesters search and request access; governors define taxonomies.

## 6. Background automation

Ingest metadata capture; rights expiry flags; duplicate clustering; stale-asset quarantine; sync status across federated stores.

## 7. AI assistance (internal only)

Internal: suggest tags/taxonomy; visual/text similarity for duplicates; retrieve candidates for a brief—always human-confirmed before brand use.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Shared findability across agency-client boundaries with tenancy walls.

## 9. Enterprise support

Rights/compliance fields; multi-DAM integration boundaries (SOL-GOV-03); audit of asset access.

## 10. Security

Tenant isolation; rights-aware access; prevent cross-brand contamination.

## 11. Scalability

Millions of assets with progressive metadata depth.

## 12. Expected business impact

Lower recreation spend; faster campaign assembly; higher brand consistency.

## 13. Expected user impact

Marketers/agencies spend less unpaid time searching; freelancers receive correct packs sooner.

## 14. Success metrics

Time-to-approved-asset; search success rate; duplicate recreation rate; % assets with required metadata; multi-DAM conflict incidents.

## 15. Dependencies

SOL-VER-01; SOL-GOV-03; SOL-EXT-01 for external searchers.

---

### Professions primarily affected

Marketing, enterprise, agencies, photographers, designers

### Related solutions

SOL-AST-02, SOL-VER-01, SOL-GOV-03
