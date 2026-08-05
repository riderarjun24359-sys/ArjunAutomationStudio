# Multi-Channel Variant Orchestration

**Solution ID:** `SOL-AST-02`  
**Capability group:** [Asset Lifecycle & Variants](../../README.md)  
**Priority coverage:** P0  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-03; Cloudinary 48% variants; Extreme Reach 93% asset prep (video ads); CC-P0-2  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Creating and locating the right variant for each channel dominates calendars. Marketing and creators cite variant production as **P0**; video ad ops report widespread asset prep issues (Extreme Reach 93%).

**Mapped problem IDs:** XP-03 (variants); MT-P0-2; CC-P0-2; VE-P1-5; MD-P1-5; FM-P1-5; Extreme Reach adjacency

## 2. Current industry workflow

Manual re-exports per platform; spreadsheet of sizes; last-minute resize in Canva/Express/CapCut (Sprint 2 stacks); theatrical + social deliverable lists explode for film.

## 3. Why it is inefficient

Craft time consumed by mechanical reformatting; calendar always behind (MT-P0-1); inconsistent brand across variants (CC-P1-5).

## 4. Ideal workflow

1) Master approved asset defined once. 2) Channel profiles declare required variants. 3) Variant jobs run as governed automation with human QC gates. 4) Rights/captions/accessibility travel with variants (link SOL-A11Y-01). 5) Delivery packs assemble from successful variants.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Humans approve masters and QC spot-checks; automation executes known transforms; channel owners maintain profiles.

## 6. Background automation

Generate variants; validate dimensions/codecs/captions presence; assemble delivery manifests; retry failed transforms; notify on QC failures.

## 7. AI assistance (internal only)

Internal: propose crop/safe-area suggestions; detect likely text overflow; never auto-publish brand-critical variants without human gate.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Agency and in-house share channel profiles; freelancers receive clear variant briefs instead of open-ended resize lists.

## 9. Enterprise support

Brand kits as constraints; audit of which variants shipped where.

## 10. Security

Variant generation stays inside tenant; prevent leakage of unreleased masters into public channel folders.

## 11. Scalability

Hundreds of channel profiles; burst campaign volumes without linear headcount.

## 12. Expected business impact

Higher content throughput per FTE; fewer late/off-format partner deliveries (MT partner late/off-brief P1).

## 13. Expected user impact

Creators/marketers escape repetitive re-export grind; editors do fewer mechanical deliveries.

## 14. Success metrics

Variants per master cycle time; % first-pass channel acceptance; manual re-export hours; off-spec delivery rate.

## 15. Dependencies

SOL-VER-01; SOL-DEL-02; SOL-A11Y-01; SOL-COST-01 (transform cost honesty).

---

### Professions primarily affected

Marketing, content creators, video editors, motion designers, filmmakers (delivery explosion)

### Related solutions

SOL-DEL-02, SOL-AST-01, SOL-CAP-01
