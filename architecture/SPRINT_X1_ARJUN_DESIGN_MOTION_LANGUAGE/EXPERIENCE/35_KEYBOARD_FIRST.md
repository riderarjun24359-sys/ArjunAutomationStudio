# EXPERIENCE-35 — Keyboard-first Interaction

## Purpose

Professionals drive the Studio primarily by keyboard. Pointer is equal, not superior.

## Global requirements

1. Every toolbar tool has a shortcut or is reachable via command palette.
2. Custom shortcuts supported (Sprint 12 concept); conflict warnings required.
3. Focus landmarks: App rail · Sidebar · Stage · Timeline · Inspector · Status.
4. `F6` / configured chord cycles landmarks; visually indicated.
5. Command palette: `Ctrl/Cmd+K` (conceptual default)—fastest path for buried actions.

## Editing baselines (conceptual—workspace may extend)

| Action | Binding concept |
|--------|-----------------|
| Play/Pause | Space (when timeline focused; not when typing) |
| Undo / Redo | Ctrl/Cmd+Z / Shift+Ctrl/Cmd+Z |
| Save | Ctrl/Cmd+S |
| Split | S (tool context) |
| Delete | Delete / Backspace with selection rules |
| Escape | Clear tool / close overlay / cancel drag |

Exact bindings documented per workspace implementation sprint; **presence** of keyboard parity is mandatory here.

## Typing vs transport

- When focus in text input, Space inserts space; transport disabled until blur.
- Global chords (Undo/Save/Palette) still work unless OS captures them.

## Menus & grids

- Arrow navigation; Home/End; typeahead.
- Timeline: arrow nudges frame/unit; Shift multiplies.

## Compliance checklist

- [ ] Landmark cycle
- [ ] Palette path
- [ ] Typing vs transport rule
- [ ] No pointer-only essential action
