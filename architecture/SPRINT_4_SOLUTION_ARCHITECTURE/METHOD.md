# Method — P0/P1 → Solution Mapping

**Sprint:** 4  
**Date:** 2026-08-05

## Inputs consumed

1. Sprint 3 [PRIORITY_MODEL.md](../../research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/PRIORITY_MODEL.md)
2. Sprint 3 [PROBLEM_INDEX.md](../../research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/PROBLEM_INDEX.md)
3. Sprint 3 [CROSS_CUTTING_PROBLEMS.md](../../research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/CROSS_CUTTING_PROBLEMS.md)
4. All Sprint 3 `professions/*.md` **Priority summary** tables (top 5; all P0/P1 rows)
5. Sprint 2 [COMPARISON_MATRIX.md](../../research/SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/COMPARISON_MATRIX.md) and relevant platform notes (e.g., Frame.io review workflow)
6. Foundation docs: Mission, Vision, Product Philosophy, Core Principles, Product Scope, Target Users, Success Metrics

## Mapping rules

1. **Inventory** every cross-cutting XP-01…XP-08 and every profession priority-summary row banded P0 or P1.
2. **Consolidate** duplicates across professions into one workflow solution; list affected professions.
3. **Group** solutions into capability groups derived from the problem set (not marketing themes).
4. **Design workflows**, not feature lists: human steps, background automation, decision ownership.
5. **Label assumptions** where evidence is Reported-only or insufficient.
6. **AI** only as internal assistance patterns inside workflows.
7. **No** UI screens, APIs, schemas, or implementation commitments.

## Priority bands in scope

| Band | Definition (Sprint 3) | Sprint 4 treatment |
|------|----------------------|-------------------|
| P0 | High×High | Must have primary workflow solution |
| P1 | High×Medium or Medium×High | Must be covered (may share a solution) |
| P2/P3 | Lower | Out of mandatory coverage (may appear as adjacency notes only) |

## Consolidation examples

| Pattern | Consolidated into |
|---------|-------------------|
| Approval latency (editors, agencies, marketing, motion) | SOL-REV-01 / SOL-REV-02 |
| Version/SSOT chaos (editors, animators, agencies) | SOL-VER-01 / SOL-VER-02 |
| Variants (marketing, creators, editors, motion, film) | SOL-AST-02 (+ SOL-DEL-02) |
| Burnout / overload (creators, marketing, agencies) | SOL-CAP-01 / SOL-CAP-02 |
| External access risk (agencies, enterprise, freelancers) | SOL-EXT-01 |

## Quality checks

- [PROBLEM_TO_SOLUTION_INDEX.md](./PROBLEM_TO_SOLUTION_INDEX.md) lists every in-scope problem
- Every solution file has sections 1–15
- Capability groups listed in [CAPABILITY_GROUPS.md](./CAPABILITY_GROUPS.md)
- Assumptions collected in [ASSUMPTIONS_AND_GAPS.md](./ASSUMPTIONS_AND_GAPS.md)
