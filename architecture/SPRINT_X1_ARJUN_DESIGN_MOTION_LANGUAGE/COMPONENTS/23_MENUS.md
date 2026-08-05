# COMPONENT-23 — Menus

## Types

Context menu, menu bar, dropdown select, command palette results list, overflow “⋯”.

## Visual

- Surface: `popover` elev.3, radius.3, shadow.S.
- Item height: 28 Compact / 32 Comfort.
- Separator: hairline `border.subtle`.
- Shortcut hint: right-aligned secondary text mono-ish tabular.
- Destructive item: coral text; separated when possible.

## Behavior

1. Open on press (menus) or right-click (context); motion `aml.preset.menu-in`.
2. Typeahead jumps to items when focus inside.
3. Nested submenus open on hover intent **150ms** or Arrow Right immediately.
4. Close on Esc, click-out, or selection; `menu-out`.
5. Command palette is a **dialog-shaped menu**: same item rules, larger width (520–640px).

## Density

Max visible items ~8 before scroll; scroll indicators subtle.

## A11y

- `role="menu"` / `menuitem` patterns (or listbox for selects—pick one model per control and keep consistent).
- Roving tabindex; active descendant announced.

## Compliance checklist

- [ ] Popover surface
- [ ] Shortcuts shown where they exist
- [ ] Nested open rules
- [ ] Faster exit animation
