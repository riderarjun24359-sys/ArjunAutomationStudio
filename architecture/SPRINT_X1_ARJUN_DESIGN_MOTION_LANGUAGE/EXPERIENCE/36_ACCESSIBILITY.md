# EXPERIENCE-36 — Accessibility (Experience Layer)

## Purpose

End-to-end inclusive behavior beyond ADL-10 visuals. Aligns with Sprint 4 accessibility capability intent and Sprint 12 a11y preferences.

## Requirements

### Semantics & structure
- Landmarks for shell regions.
- Meaningful names for tools, clips, tracks (accessible name ≠ empty).
- Live regions for workspace switch, save success/fail, selection count changes (debounced).

### Keyboard
- Full EXP-35 compliance.
- Focus never lost to `display:none` without relocation.

### Screen readers
- Announce selection: type + name + time range when relevant.
- Do not announce playhead every frame—only on stop/seek commit.

### Preferences
| Pref | Behavior |
|------|----------|
| Reduced motion | AML reduced paths |
| High contrast | `forge-hc` theme |
| Larger UI | Comfort density + type bump one step where feasible |
| Captions (preview) | When media supports; control discoverable |

### Media & canvas
- Canvas tools expose equivalent list/table alternatives for critical selection where feasible (e.g., clip list).
- Color-blind safe content hues: avoid sole red/green differentiation for status.

## Testing gate (pre-UI ship)

- Keyboard-only pass on critical journeys.
- Contrast audit Night/Day/HC.
- Screen reader spot-check on import → place → trim → export package.

## Compliance checklist

- [ ] Landmarks + names
- [ ] Live region policy
- [ ] Prefs honored
- [ ] Testing gate planned for implementation sprints
