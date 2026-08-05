# COMPONENT-30 — Notifications

## Channels

| Channel | Use | Persistence |
|---------|-----|-------------|
| **Toast** | Transient success/info | Auto-dismiss 4–6s |
| **Banner** | Workspace-level warning | Until dismissed or resolved |
| **Status bar** | Sync/autosave/health | Ongoing |
| **Notification center** | History / mentions / review | Until read/archived |
| **System blocking** | Crash/recovery | Modal or elev.5 banner |

## Visual

- Toast: elev.3, left semantic bar 3px, icon + title + optional action.
- Max width 360px; stack bottom-right (LTR) max 3 visible.
- Motion: AML-19/20; enter from y+8px fade.

## Rules

1. Do not toast every autosave—status bar pulse only.
2. Errors that need recovery use banner + EXP-33 actions.
3. Toasts pause auto-dismiss on hover/focus.
4. Announcements: polite for info/success; assertive for errors.
5. Enterprise audit events may appear in center without toast spam—batch.

## Compliance checklist

- [ ] Correct channel choice
- [ ] Stack limit
- [ ] A11y politeness
- [ ] Autosave not toasted
