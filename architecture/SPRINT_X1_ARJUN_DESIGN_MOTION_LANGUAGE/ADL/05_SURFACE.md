# ADL-05 — Surface System

## Purpose

Surfaces define **what kind of plane** the user is on: canvas, rail, inspector, modal, glass-less overlays. Arjun surfaces are matte and material-honest—no acrylic/blur fashion as brand default.

## Surface types

| Token | Role | Fill | Border | Notes |
|-------|------|------|--------|-------|
| `adl.surface.canvas` | Timeline, stage, artboard, waveform | `bg.canvas` | none or microgrid | Content king |
| `adl.surface.rail` | Sidebar, toolbar, status bar | `bg.rail` | hairline to canvas | Structural |
| `adl.surface.panel` | Docked panel body | `bg.panel` | hairline | Default chrome body |
| `adl.surface.inspector` | Property stacks | `bg.panel` | row separators only | Dense forms |
| `adl.surface.popover` | Menus, tooltips, pickers | elev.3 fill | 1px strong | Opaque |
| `adl.surface.modal` | Dialogs | elev.4 fill | 1px + shadow | Scrim behind |
| `adl.surface.banner` | Inline alerts | tinted semantic wash @ 12–16% | left 3px semantic bar | Not a toast |
| `adl.surface.ghost` | Transparent hit overlays | transparent | focusable ring only | Drag ghosts use AML-18 |

## Material rules

1. **Matte default** — no backdrop-blur chrome in editing workspaces (perf + clarity).
2. Optional blur only for non-critical marketing/onboarding moments—never inspectors.
3. Surfaces do not stack cards inside cards; use **section separators** and spacing.
4. Selected surface state: 1px Precision Cyan or Ember (tool-dependent), not fill flood.
5. Disabled surface: reduce opacity of content, keep structure; do not gray-wash entire panel.

## Radius scale

| Token | px | Use |
|-------|----|-----|
| `adl.radius.0` | 0 | Timeline clips optional sharp; rails flush |
| `adl.radius.1` | 2 | Dense Compact controls |
| `adl.radius.2` | 4 | Default buttons/inputs Compact–Comfort |
| `adl.radius.3` | 6 | Popovers, dialogs |
| `adl.radius.4` | 8 | Empty-state illustrations frames only |
| `adl.radius.pill` | 999 | **Forbidden** for chrome except scrubber thumbs & continuous toggles |

Avoid rounded-full pill clusters as navigation.

## Scrim & isolation

- Modal scrim: `adl.shadow.scrim`; click-outside follows dialog rules (COMPONENT-24).
- Canvas never dims for panel open/close—only for modal/blocking flows.

## Compliance checklist

- [ ] Correct surface type per region
- [ ] No blur on pro chrome
- [ ] Radius from scale; pill not abused
