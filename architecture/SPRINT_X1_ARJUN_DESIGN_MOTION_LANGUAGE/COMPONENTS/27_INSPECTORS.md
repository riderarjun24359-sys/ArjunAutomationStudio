# COMPONENT-27 — Inspectors

## Purpose

Right-rail property context for the selection (clip, layer, track, asset, review item).

## Anatomy

Selection header (name + type chip) → sticky section nav (optional) → property groups → advanced disclosure.

## Visual

- Surface: `inspector`
- Groups: uppercase micro label OR title-sm + separator (prefer sentence-case title-sm)
- 2-column label/value grid (ADL-07)
- Mixed selection: show common properties; divergent = “Mixed” in secondary text

## Behavior

1. Updates apply **on change** for continuous controls (sliders); **on commit** (Enter/blur) for text—document per property type in Property Editors.
2. Locked selection shows read-only values + reason (“Track locked”).
3. Multi-workspace: inspector schema switches with workspace kind; shared asset fields stay stable.

## Rules

- Inspectors are not settings pages—link out to Settings for globals.
- No marketing cards; density first.
- Keyboard: Tab cycles fields; Esc returns focus to canvas/timeline landmark.

## Compliance checklist

- [ ] Selection header present
- [ ] Mixed-state pattern
- [ ] Commit model documented per control
