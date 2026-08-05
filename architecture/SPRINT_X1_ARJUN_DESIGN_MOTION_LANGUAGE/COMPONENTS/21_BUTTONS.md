# COMPONENT-21 — Buttons

## Anatomy

`[ optional icon ] [ label ] [ optional caret ]` inside `adl.surface` control with `adl.radius.2`.

## Variants

| Variant | Role | Visual |
|---------|------|--------|
| **Primary** | One per view region | Ember fill, inverse text |
| **Secondary** | Common actions | Rail border, transparent/rail fill |
| **Tertiary / Ghost** | Low emphasis | Text + hover wash |
| **Destructive** | Delete / break | Coral fill or coral outline + label |
| **Tool** | Toolbar toggle | Icon button 28/32; selected = ember underline or cyan edge |
| **Link-button** | Inline textual | Cyan/ember text; underline on hover |

## Sizes

| Size | Height | Type |
|------|--------|------|
| Compact | 28px | `ui` 12 |
| Comfort | 32px | `body` 13 |
| Large | 36px | `title-sm` 14 — dialogs only |

## States

Default → Hover (`rail-4` / ember-400) → Pressed (ember-600) → Focus (ADL-10 ring) → Disabled (opacity + not-allowed) → Loading (spinner replaces icon, label stays).

## Rules

1. **One Primary** per dialog or panel footer.
2. Icon-only requires `aria-label` + tooltip.
3. Do not use pill shape except rare marketing CTAs outside the studio shell.
4. Keyboard: Space/Enter activate; tools participate in toolbar roving tabindex (EXP-35).
5. Motion: state color `snap` 80ms; loading uses AML-19 spinner.

## Compliance checklist

- [ ] Variant taxonomy only
- [ ] Primary scarcity
- [ ] Focus + label for icon-only
