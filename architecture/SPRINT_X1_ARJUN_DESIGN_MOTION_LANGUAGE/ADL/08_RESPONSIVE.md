# ADL-08 — Responsive Rules

## Purpose

Studio is **desktop-first creative ops**. Responsiveness preserves task continuity; it does not turn the editor into a phone app.

## Breakpoint tokens

| Token | Width | Intent |
|-------|-------|--------|
| `adl.bp.compact-shell` | < 1100px | Collapse side regions aggressively |
| `adl.bp.standard` | 1100–1439px | Default dual-rail layout |
| `adl.bp.wide` | 1440–1919px | Comfortable inspector + timeline |
| `adl.bp.ultra` | ≥ 1920px | Multi-panel pro layouts |
| `adl.bp.companion` | < 768px | Review/approve companion only |

## Collapse strategy

| From | Behavior |
|------|----------|
| Ultra → Wide | Keep all regions; tighten padding to Compact |
| Wide → Standard | Timeline height reduces; icons-only optional on utility rail |
| Standard → Compact-shell | Sidebar becomes overlay drawer; inspector becomes tabbed sheet |
| Companion | Read-only review, comments, approvals; **no** timeline edit requirement |

## Workspace switching on small widths

- Workspace switcher remains reachable (menu or icon rail).
- Unified Creative Project tabs may collapse to a dropdown.
- Never hide Save / Undo / transport behind overflow without a keyboard path.

## Touch & pointer

- Desktop: 28–32px targets Compact/Comfort.
- Companion / tablet review: ≥ 44px targets for primary actions.
- Drag handles on dockers: minimum 4px visible, 8px hit.

## Orientation

- Landscape preferred for edit.
- Portrait companion: stack comments above preview; hide mixer.

## Compliance checklist

- [ ] Desktop-first collapse order followed
- [ ] Companion scope not over-claimed as full editor
- [ ] Critical actions remain keyboard-reachable when chrome collapses
