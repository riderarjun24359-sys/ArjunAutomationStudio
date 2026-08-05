# AML-20 — Success / Error Motion

## Purpose

Finite, calm confirmation—trustworthy for enterprise, never gamified.

## Success

| Element | Motion |
|---------|--------|
| Toast / inline | Jade accent bar fills 200ms `forge-out`; icon optional check in `snap` |
| Button completion | Ember → Jade flash via `pulse` 320ms then settle to idle |
| Approved review | Jade pulse once on badge; no confetti |
| Export complete | Determinate bar completes linear; then jade check |

**Forbidden:** confetti, balloon, infinite bounce, sound by default (user may enable sonic cues separately).

## Error

| Element | Motion |
|---------|--------|
| Toast / banner | Coral bar; horizontal micro-shake **±3px**, 180ms total, 2 oscillations max |
| Field error | Border coral + message fade-in `quick` 120ms |
| Destructive confirm | No shake; stillness + clear copy (seriousness) |
| Hard failure | System banner elev.5; no loop animation |

## Rules

1. Shake only for **field/form** errors and rejected drops—not for every toast.
2. Reduced motion: no shake; color + text only.
3. Success and error pulses play **once**; never loop.
4. Pair all motion with textual state (EXP-33).
5. Screen reader announcements carry the meaning; motion is secondary.

## Compliance checklist

- [ ] Finite pulse only
- [ ] Shake limits respected
- [ ] No confetti / game juice
- [ ] Reduced-motion path
