# COMPONENT-25 — Sidebars

## Role

Left **Project / Media / Assets** rail; optionally right twin forbidden—right is Inspector (COMPONENT-27).

## Anatomy

Header (section switch) → Search → Tree/List → Footer utilities (import, sync).

## Visual

- Surface: `rail`
- Width per ADL-07
- Active section: Ember underline or cyan left bar 2px
- Tree indent: `space.3` per level; disclosure triangles 16px

## Behavior

1. Collapse to icon rail (48px) with tooltips; motion AML-16.
2. Drag assets from sidebar follows AML-18.
3. Multi-select: Shift/Ctrl|Cmd consistent with OS + EXP-39.
4. Virtualize lists > 200 rows.

## Rules

- Sidebar never hosts primary transport controls (those stay toolbar/timeline).
- Enterprise libraries and personal bins share the same tree chrome.

## Compliance checklist

- [ ] Rail surface + width tokens
- [ ] Collapse behavior
- [ ] Virtualization threshold
