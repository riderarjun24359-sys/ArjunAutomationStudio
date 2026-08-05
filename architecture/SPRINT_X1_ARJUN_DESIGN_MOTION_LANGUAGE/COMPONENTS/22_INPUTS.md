# COMPONENT-22 — Inputs

## Types covered

Text, number/stepper, textarea, select (see Menus), checkbox, radio, switch, slider, combobox, timecode field.

## Anatomy

Label (above or inspector left) → Control → Helper/Error.

## Visual

- Height: Compact 28 / Comfort 32.
- Border: `role.border.strong` 1px; focus → cyan ring + ember-capable border on primary forms.
- Fill: slightly recessed vs panel (`elev.0` wash).
- Radius: `radius.2`.

## Number & timecode

- Tabular mono (`timecode-mono`).
- Steppers: nudge by unit; Shift = ×10; Alt = fine.
- Timecode validates on blur; invalid → coral + message (AML-20).

## Switch / checkbox

- Switch for immediate settings; checkbox for multi-select forms.
- Selected switch uses Ember track; not purple.
- Indeterminate checkbox allowed for partial track selection.

## Slider

- Track 2px; thumb 12px; value tooltip on drag.
- Follows pointer; release `snappy` if snapping to marks.

## Rules

1. Labels always visible for inspector fields (placeholder ≠ label).
2. Errors inline below field; announce on invalid submit.
3. Autocomplete and password managers: do not block paste in creative fields.
4. Disabled fields remain readable (contrast ≥ 3:1 for value if still informative).

## Compliance checklist

- [ ] Label present
- [ ] Mono for numeric/timecode
- [ ] Error pattern matches AML-20 / EXP-33
