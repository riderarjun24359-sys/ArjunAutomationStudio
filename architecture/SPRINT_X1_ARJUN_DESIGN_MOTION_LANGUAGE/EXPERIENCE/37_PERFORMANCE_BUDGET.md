# EXPERIENCE-37 — Performance Budget

## Purpose

Experience quality includes speed. Motion and visuals must not compromise editing.

## Budgets (experience targets)

| Metric | Target | Notes |
|--------|--------|-------|
| Shell interactive after open | ≤ 2s warm / ≤ 5s cold (local) | Conceptual; measure in impl sprints |
| Workspace switch motion | ≤ 280ms | AML-15 |
| Timeline scrub frame paint | ≤ 16ms ideal / ≤ 33ms min | Virtualize |
| Inspector keystroke to paint | ≤ 50ms | Debounce expensive derived |
| Animation concurrent (shell) | ≤ 3 springs; avoid layout thrash | AML-14 |
| Toast mount cost | Negligible; virtualize center lists | |

## Rules

1. Prefer transform/opacity for AML animations.
2. No shimmer on large timelines.
3. Images/icons: sprite or batched; no layout shift.
4. Hit testing and drag ghosts use lightweight layers.
5. If budget exceeded, **cut motion** before cutting features.
6. Enterprise large projects (10k+ clips): follow Release 0.1 performance posture—windowed queries, no decorative per-clip DOM animation.

## Compliance checklist

- [ ] Motion under budget
- [ ] Virtualization where listed
- [ ] Degradation path = less motion
