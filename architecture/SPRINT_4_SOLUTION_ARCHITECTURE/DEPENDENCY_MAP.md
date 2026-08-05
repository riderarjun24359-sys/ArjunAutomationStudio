# Dependency Map

**Sprint:** 4  
**Date:** 2026-08-05

Dependencies are **workflow/capability dependencies**, not package or API dependencies.

## Foundational layer (many solutions depend)

| Dependency | Needed by (examples) | Notes |
|------------|----------------------|-------|
| Identity & ownership model | Nearly all | Foundation P2 Ownership |
| Version identity (SOL-VER-01) | Review, publish, delivery, variants | SSOT backbone |
| External access (SOL-EXT-01) | Review shares, vendors, freelancers | Least privilege |
| Capacity accounting (SOL-CAP-01) | Marketing/creator throughput solutions | Wait vs craft time |

## Solution dependency edges (primary)

```
SOL-VER-01 ← SOL-REV-01 ← SOL-REV-02
SOL-VER-01 ← SOL-VER-02 ← SOL-PERF-01
SOL-VER-01 ← SOL-AST-01 ← SOL-AST-02 ← SOL-DEL-02
SOL-AST-02 ← SOL-A11Y-01
SOL-MED-01 ← SOL-MED-02
SOL-EXT-01 ← SOL-EXT-02
SOL-REV-01 ← SOL-COM-01 ← SOL-DEL-01
SOL-CAP-01 ← SOL-CAP-02
SOL-GOV-03 ← SOL-COST-01
SOL-GOV-01 ← SOL-REV-02
SOL-GOV-02 ← SOL-COST-01 / SOL-GOV-03
SOL-HAN-01 ← SOL-REV-01 / SOL-VER-01
SOL-HAN-02 ← SOL-VER-02 / SOL-PERF-01
```

## Parallelizable tracks (architectural hypothesis)

**(Assumption)** Implementation sequencing is out of scope; conceptually parallel tracks could be:

1. Review + Version truth  
2. Assets + Variants + Delivery  
3. Media movement + External security  
4. Capacity + Commercial boundaries  
5. Enterprise governance + Cost transparency  
6. Accessibility + Handoff integrity (cross-cutting quality)

## Circular dependency avoidance

- Review binds to version IDs (SOL-VER-01) but does not own storage federation (SOL-GOV-03).
- Cost visibility observes usage; it does not invent version truth.
- Capacity orchestration consumes wait-state signals from review/media; it does not replace them.
