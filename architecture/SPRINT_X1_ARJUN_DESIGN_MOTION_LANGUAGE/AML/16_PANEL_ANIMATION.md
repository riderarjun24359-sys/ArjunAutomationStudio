# AML-16 — Panel Animation Rules

## Purpose

Docked panels, drawers, and collapsing regions use **Rail** motion—axis-aligned, predictable, interruptible.

## Patterns

| Pattern | Motion | Duration | Easing / Spring |
|---------|--------|----------|-----------------|
| Dock expand/collapse | Width/height via transform or grid animation preferring transform wrapper | `rail` 160ms | `aml.ease.rail` |
| Overlay drawer (compact-shell) | TranslateX from edge | 160–200ms | `spring.panel` or rail ease |
| Panel tab switch | Crossfade content only | `quick` 120ms | `forge-out` / `forge-in` |
| Popover attach | Fade + 4px rise | `forge` 200ms | `forge-out` |
| Collapse to icon rail | Width to 48px | `rail` 160ms | `rail` |

## Rules

1. Adjacent panels do not bounce when one resizes; live resize follows pointer with **no easing**; pointer-up may soft-snap to preset widths with `spring.snappy`.
2. Closing is faster (`forge-out` duration 140ms).
3. Do not animate panel content layout (form fields reflow) during dock motion—clip/fade.
4. Maximizing a panel (Focus): chrome dims without moving canvas origin more than necessary.
5. Persist last size; animate only the delta on user toggle, not on every project open (instant restore).

## Compliance checklist

- [ ] Axis-aligned rail language
- [ ] Live resize uncued
- [ ] Faster close
