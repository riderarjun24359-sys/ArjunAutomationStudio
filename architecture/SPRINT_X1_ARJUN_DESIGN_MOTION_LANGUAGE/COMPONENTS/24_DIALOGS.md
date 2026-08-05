# COMPONENT-24 — Dialogs

## Types

| Type | Use | Dismiss |
|------|-----|---------|
| **Modal** | Confirmations, blocking forms | Explicit action; Esc if non-destructive |
| **Destructive modal** | Delete, irrevocable | Require confirm input when high risk; Esc = cancel |
| **Modeless / utility** | Color pickers attached, small tools | Click-out OK |
| **Wizard** | Onboarding multi-step | Back/Cancel; progress indicated |

## Anatomy

Scrim → Container (elev.4) → Header title → Body → Footer actions (Secondary left/Cancel, Primary right).

Widths: S 360 / M 480 / L 640 / XL 800 (rare).

## Rules

1. One dialog layer at a time for modals; stack only for nested pickers inside.
2. Initial focus: first meaningful field or Primary; restore focus on close.
3. Do not open modals spontaneously during playback without pause confirmation for blocking ones.
4. Motion: `modal` / `modal-out` presets.
5. Title = verb + object (“Delete clip”, “Export package”).

## Compliance checklist

- [ ] Focus trap + restore
- [ ] Footer button order
- [ ] Destructive pattern when needed
