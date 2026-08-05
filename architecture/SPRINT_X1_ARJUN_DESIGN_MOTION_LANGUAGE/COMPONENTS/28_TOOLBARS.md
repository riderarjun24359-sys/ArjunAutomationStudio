# COMPONENT-28 — Toolbars

## Types

App utility bar, workspace tool rail, timeline transport bar, contextual selection bar.

## Visual

- Surface: `rail`
- Height: 36–40 Compact app bar; tool rails 32–36
- Groups separated by hairline or `space.3` gap
- Active tool: cyan edge or ember underline (pick one per bar and keep)

## Behavior

1. Roving tabindex within tool groups; Tab moves between groups/landmarks.
2. Overflow “⋯” at narrow widths; never hide Undo/Save/transport without keyboard.
3. Contextual bars appear adjacent to selection or under app bar—not both fighting.
4. Icons follow ADL-06; every tool has tooltip with shortcut.

## Transport cluster (Video/Audio)

Play/Pause · Stop · Frame step · Loop — visually grouped; always left or center-consistent across workspaces.

## Compliance checklist

- [ ] Group separators
- [ ] Overflow rules
- [ ] Tooltips + shortcuts
- [ ] Roving tabindex
