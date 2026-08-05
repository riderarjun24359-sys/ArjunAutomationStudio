# EXPERIENCE-39 — Interaction Consistency Rules

## Purpose

Same user intent → same interaction pattern across workspaces.

## Canonical patterns

| Intent | Pattern |
|--------|---------|
| Select | Click / Shift-range / CtrlCmd-toggle |
| Open context actions | Right-click or Shift+F10 |
| Edit value | Inspector commit rules (COMPONENT-29) |
| Move in time/space | Drag with AML-18 or keyboard nudge |
| Confirm destructive | COMPONENT-24 destructive modal |
| Search in lists | Sidebar search field top; `/` focuses when safe |
| Command anything | Command palette |
| Undo | Global undo stack per project session |

## Forbidden inconsistencies

- Different multi-select modifiers per workspace.
- Hover-only essential actions.
- Drag without Esc cancel.
- Modal confirm for trivial toggles; missing confirm for destructive.
- Toast for autosave in one workspace and silent in another—status bar everywhere.

## Feedback loop

Every action gets one of: immediate view update, progress, or error—never silent failure.

## Compliance checklist

- [ ] Patterns from table
- [ ] Modifiers consistent
- [ ] Feedback non-silent
