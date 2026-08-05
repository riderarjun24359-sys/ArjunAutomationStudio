# COMPONENT-29 — Property Editors

## Purpose

Specialized value editors used inside inspectors and dialogs—consistent commit semantics and motion.

## Editor catalog (conceptual)

| Editor | Commit | Notes |
|--------|--------|-------|
| Text | blur / Enter | Esc reverts uncommitted |
| Number / stepper | immediate on step; blur for typed | Clamp + unit label |
| Timecode | blur / Enter | Mono; invalid blocks commit |
| Color | immediate on drag; commit on close | Popover; eyedropper tool |
| Enum select | immediate | Menu component |
| Segmented control | immediate | Max 5 segments |
| Curve / keyframe micro | immediate with undo coalescing | Advanced disclosure |
| Boolean switch | immediate | Ember track |
| Asset ref | on pick | Opens picker dialog |
| Gradient / fill (Design) | immediate on stop | |

## Undo coalescing

- Continuous drags = one undo step on pointer-up.
- Typed text = one step per commit.

## Visual

- Align units (px, dB, %) in a fixed right column.
- Expression/bindable fields (future) get a small “ƒ” affordance—secondary, not playful.

## Rules

1. Never invent a one-off slider style—reuse COMPONENT-22.
2. Dangerous properties (delete media link) use destructive confirm.
3. Read-only computed properties use secondary text, not disabled inputs pretending editable.

## Compliance checklist

- [ ] Commit model listed
- [ ] Undo coalescing for drags
- [ ] Units aligned
