# AML-13 — Easing Library

## Purpose

A small, named easing set—Arjun-specific names, not Material “standard” clones as identity.

## Easing tokens

| Token | Cubic bezier (x1,y1,x2,y2) | Character | Use |
|-------|----------------------------|-----------|-----|
| `aml.ease.linear` | 0,0,1,1 | Mechanical | Scrub-linked, progress determinate |
| `aml.ease.forge-out` | 0.22, 1, 0.36, 1 | Decisive decelerate | Enters (modal, popover, rail) |
| `aml.ease.forge-in` | 0.4, 0, 0.2, 1 | Clean accelerate | Exits, dismissals |
| `aml.ease.rail` | 0.25, 0.1, 0.25, 1 | Neutral UI | Panel docks, tabs |
| `aml.ease.snap` | 0.2, 0, 0, 1 | Crisp | Micro interactions |
| `aml.ease.cadence` | 0.33, 0, 0.2, 1 | Workspace breath | Workspace transitions |
| `aml.ease.pulse` | 0.45, 0, 0.55, 1 | Symmetric attention | Success/error pulse |

## Selection rules

1. Default enter = `forge-out` + matching duration.
2. Default exit = `forge-in` + shorter duration.
3. Dragging follows pointer (no easing); drop settle may use spring (AML-14) or `forge-out` 120–160ms.
4. Never use elastic/back easings that overshoot > 2% on chrome (springs define intentional overshoot separately).
5. Reduced motion: only `linear` fades or instant.

## Named pairs (presets)

| Preset | Duration | Easing |
|--------|----------|--------|
| `aml.preset.menu-in` | forge 200 | forge-out |
| `aml.preset.menu-out` | forge-out 140 | forge-in |
| `aml.preset.rail-toggle` | rail 160 | rail |
| `aml.preset.workspace` | cadence 280 | cadence |

## Compliance checklist

- [ ] Only library easings
- [ ] Enter/exit pairing correct
- [ ] No unbounded elastic on chrome
