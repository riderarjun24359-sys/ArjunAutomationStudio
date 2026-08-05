# AML-14 — Spring Physics Standards

## Purpose

Springs are reserved for **physical continuity** (drag settle, sheet snap). Most chrome uses duration+easing. Springs must feel precise, not toy-like.

## Spring tokens

Parameters are conceptual (stiffness / damping / mass). Implementations map to their physics engine equivalently.

| Token | Stiffness | Damping | Mass | Overshoot | Use |
|-------|-----------|---------|------|-----------|-----|
| `aml.spring.snappy` | 520 | 38 | 1 | ≤1% | Toggle, small handles |
| `aml.spring.panel` | 380 | 34 | 1 | ≤2% | Drawer/sheet settle |
| `aml.spring.drag` | 280 | 30 | 1.1 | ≤3% | Drop settle to slot |
| `aml.spring.soft` | 180 | 26 | 1.2 | ≤4% | Onboarding only |

## Rules

1. Editing chrome prefers `snappy` / `panel`; never `soft` on timeline.
2. If settle time would exceed **350ms** to rest, switch to duration easing instead.
3. Reduced motion: replace springs with instant or 80ms linear fade.
4. Springs must not animate filter/blur or layout thrash; transform/opacity only.
5. Concurrent springs capped: ≤ 3 active spring animations in shell (perf).

## When not to use springs

- Workspace switches (use cadence easing).
- Determinate progress.
- Scrubbing / playhead.
- Text size or color transitions.

## Compliance checklist

- [ ] Spring token named
- [ ] Overshoot within limit
- [ ] Reduced-motion fallback
