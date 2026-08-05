# COMPONENT-26 — Panels

## Purpose

Generic dockable regions (history, scopes, scopes mixer, comments) sharing one chrome grammar.

## Anatomy

Drag handle / title · panel menu · close/collapse → body scroll → optional footer.

## Visual

- Surface: `panel`
- Title: `title-sm` semibold
- Separators: hairline, not cards-in-cards
- Empty body: EXP-31 pattern

## Docking rules

1. Panels declare allowed docks (left/right/bottom/float).
2. Float uses elev.3; re-dock animates via AML-16.
3. Tabs within a dock: text tabs Compact; overflow menu for >5.
4. Panel IDs stable for layout persistence (Sprint 12 alignment).

## Rules

- No nested scroll traps without keyboard escape.
- Panel chrome height 32 Compact / 36 Comfort.
- Background tasks show status in panel footer, not modal.

## Compliance checklist

- [ ] Shared chrome anatomy
- [ ] Dock permissions clear
- [ ] Persistence-friendly IDs
