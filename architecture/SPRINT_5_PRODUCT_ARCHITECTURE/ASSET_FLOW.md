# Asset Flow

**Sprint:** 5 — Definition (7)  
**Date:** 2026-08-05

## Purpose

Describe how assets move through the AAS OS from intake to accepted multi-channel existence—conceptual flow only, not storage schemas or DAM vendor design.

## End-to-end continuum

```
Intake / ingest
    → Register & govern findability (SOL-AST-01)
    → Version identity & working edits (SOL-VER-01)
    → Review / brand / a11y gates (SOL-REV-*, SOL-GOV-01, SOL-A11Y-01)
    → Publish pin for consume (SOL-VER-02)
    → Variant orchestration (SOL-AST-02)
    → Media movement / vendor sync when heavy (SOL-MED-01/02)
    → Delivery QC & acceptance (SOL-DEL-01/02)
    → Archive / retention / lineage remains inspectable
```

## Asset states (conceptual)

| State | Meaning |
|-------|---------|
| Unregistered / external-only | Exists outside OS; not yet governed |
| Registered candidate | Findable candidate; ownership incomplete until claimed |
| Working | Editable lineage under version truth |
| In review | Bound to decision cycle(s) |
| Approved (contextual) | Approval is for a purpose/context—not infinite |
| Published pin | Safe for downstream consume |
| Variant set | Channel/device derivatives with lineage to master |
| In delivery | Package under format-spec QC |
| Accepted / delivered | “Done” for client/channel purpose |
| Archived / restricted | Retained with access controls |

## Flow rules (OS invariants)

1. **Findability before thrash** — search waste is a first-class failure mode (XP-03; CA-P1-4).  
2. **Lineage is mandatory for variants** — variants are governed automation with human QC, not anonymous exports (SOL-AST-02).  
3. **Publish ≠ local save** — consume paths use pins (SOL-VER-02).  
4. **Heavy media movement is part of asset flow** for film/anim contexts (SOL-MED-*), not a separate product.  
5. **Delivery acceptance closes the loop**—export alone does not (SOL-DEL-*).  
6. **Federated systems of record allowed** — **(Assumption)** multi-DAM reality persists; AAS orchestrates identity and policy across declared records (Sprint 4).  

## Contamination and tenancy

Agency/enterprise flows enforce client/brand isolation: assets do not silently cross client spaces (CA-P0-1). Cross-space reuse requires explicit publish/permission.

## Cost and capacity overlays

Asset-heavy automation (variants, AI-assisted transforms, renders) emits attribution signals to Cost Transparency and Capacity Ops (XP-05, XP-04)—without inventing a separate asset-finance product.

## Grounding summary

| Flow segment | Evidence / solution |
|--------------|---------------------|
| Findability | Cloudinary DAM themes; SOL-AST-01 |
| Variants | XP-03; MT/CC variant load; SOL-AST-02 |
| Movement | FM/AN P0s; SOL-MED-* |
| Delivery | PH handoff; Extreme Reach prep theme; SOL-DEL-* |
| Integrity | SOL-HAN-02 catalogs/dependencies; SOL-VER-* |
