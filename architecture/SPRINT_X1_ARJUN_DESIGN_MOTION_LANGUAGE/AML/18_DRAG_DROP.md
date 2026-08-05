# AML-18 — Drag & Drop Motion

## Purpose

Drag feels like lifting a tool or clip in the Forge: clear grab, honest follow, decisive drop.

## Phases

| Phase | Visual | Motion |
|-------|--------|--------|
| **Lift** | Ghost at `elev.3`, 96% scale → 100%, cursor grab | `snap` 80ms |
| **Follow** | Ghost opacity 0.92; optional 4px offset | Pointer 1:1 |
| **Valid target** | Target outline Precision Cyan; auto-scroll edges | Outline `snap` |
| **Invalid** | Ghost opacity 0.5; coral no-drop cursor | Instant |
| **Drop accept** | Ghost settles into slot | `spring.drag` or 120ms forge-out |
| **Drop reject** | Ghost returns to origin | 160ms forge-in |
| **Cancel (Esc)** | Same as reject | Immediate interrupt |

## Rules

1. Drag threshold: **4px** before lift (avoid accidental drags).
2. Keyboard move alternative required (EXP-35)—motion for keyboard reposition is discrete nudge, not fake drag ghost.
3. Multi-select drag: single stacked ghost with +N badge; not N full ghosts.
4. Cross-workspace drag (assets): ghost may travel over shell; shell does not animate underneath.
5. Reduced motion: no scale lift; opacity change only; drop instant.

## Hit feedback

- Insertion line (timeline): 2px cyan.
- Folder highlight (bin): rail-4 fill wash 20%.

## Compliance checklist

- [ ] Lift / follow / settle phases
- [ ] Esc cancel
- [ ] Keyboard alternative exists
