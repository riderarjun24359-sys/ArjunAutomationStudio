# EXPERIENCE-33 — Error Recovery

## Purpose

Errors are recoverable work incidents, not dead ends.

## Error classes

| Class | Example | UX |
|-------|---------|-----|
| **Field** | Bad timecode | Inline coral + fix hint |
| **Action** | Edit rejected | Toast/banner + why + undo if applicable |
| **Session** | Autosave fail | Banner + retry + save-as |
| **Integrity** | Project conflict | Blocking dialog + choices |
| **System** | Crash recovery | Recovery wizard; restore checkpoint |

## Required elements

1. What happened (plain language).  
2. Why it matters (optional short).  
3. What to do next (primary action).  
4. Escape hatch (cancel/dismiss/report).  
5. Correlation ID for enterprise support when system-level.

## Rules

- Never wipe user edits silently—offer restore.
- Destructive failures require confirmation of data loss risk.
- Motion per AML-20; no joke copy.
- Log for diagnostics; user-facing message stays human.

## Compliance checklist

- [ ] Class mapped
- [ ] Next action present
- [ ] Correlation ID on system errors
