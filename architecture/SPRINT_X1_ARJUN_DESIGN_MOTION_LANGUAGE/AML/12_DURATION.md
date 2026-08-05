# AML-12 — Animation Duration Standards

## Purpose

Fixed duration ladder so every surface feels like one product.

## Duration tokens (ms)

| Token | ms | Use |
|-------|-----|-----|
| `aml.duration.instant` | 0 | Reduced-motion hard cut; scrubbing |
| `aml.duration.snap` | 80 | Hover color, toggle knobs, focus settle |
| `aml.duration.quick` | 120 | Tooltips, icon state, small fades |
| `aml.duration.rail` | 160 | Docked panel width/height toggles |
| `aml.duration.forge` | 200 | Popover / menu enter |
| `aml.duration.forge-out` | 140 | Popover / menu exit (faster exit) |
| `aml.duration.modal` | 220 | Dialog enter |
| `aml.duration.modal-out` | 160 | Dialog exit |
| `aml.duration.cadence` | 280 | Workspace switch cross-rail |
| `aml.duration.pulse` | 320 | Success/error attention curve (single) |
| `aml.duration.enter-slow` | 400 | Rare onboarding only; never edit chrome |

## Rules

1. Exit ≤ enter for overlays (feels responsive).
2. Chained sequences total ≤ **500ms** unless user-initiated cinematic onboarding.
3. Looping loaders: period 900–1200ms; see AML-19.
4. Timeline scrubbing / playhead under user drag: **instant** (0ms easing).
5. Theme switch large fill fade ≤ 120ms.

## Stagger

| Context | Stagger |
|---------|---------|
| Menu item reveal | **Forbidden** in Compact; optional 15ms in onboarding only |
| Notification stack | 40ms between items, max 3 |
| Empty-state illustration | optional 60ms once |

## Compliance checklist

- [ ] Durations from table only
- [ ] Faster exits
- [ ] No >400ms in editing chrome
