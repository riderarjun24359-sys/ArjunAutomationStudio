# ADL-06 — Iconography Rules

## Purpose

Icons are **tool glyphs** for a creative console—not emoji, not illustration fillers in chrome.

## Style contract

| Attribute | Rule |
|-----------|------|
| Optical size | 16px default chrome; 12px dense; 20px empty-state actions |
| Stroke | 1.5px @ 16px optical; rounded joins, square caps avoided |
| Grid | Designed on 16×16 with 1px padding; key shapes align to pixel |
| Corner | Slightly softened (match `radius.1` personality), not bubble |
| Fill vs stroke | Outline default; solid fill for selected/active tool only |
| Color | Inherit `currentColor` from role tokens; never hard-coded brand in asset |

## Naming

`adl.icon.<domain>.<name>` e.g. `adl.icon.timeline.razor`, `adl.icon.audio.fade`, `adl.icon.design.boolean-union`.

## Semantic icons

| Meaning | Shape guidance |
|---------|----------------|
| Play / transport | Geometric transport set, consistent triangle/square language |
| Warning | Angular mark (not Material-identical); pair with text |
| Error | Coral + distinctive mark; never color-only |
| Success | Jade check adapted to Forge stroke |
| Precision / snap | Cyan magnet/crosshair family |

## Do / Don't

**Do**

- Provide text label or tooltip for every toolbar icon.
- Keep metaphor consistent across Video/Audio/Design where the action is the same (e.g. Undo).
- Offer high-contrast variants (stronger stroke) for HC theme.

**Don't**

- Use emoji in toolbars or notifications as primary affordance.
- Use filled multicolor marketplace stickers in shell chrome.
- Mirror / flip icons in RTL without reviewing directional meaning (carets, media transport).

## Badge & status dots

- Status dots: 6px / 8px circle; must accompany text in lists for a11y.
- Notification badges: max 2 digits + “9+”; Ember or Coral by severity; never decorative.

## Compliance checklist

- [ ] Optical sizes from contract
- [ ] Labels/tooltips present
- [ ] HC stroke variant planned
- [ ] No emoji-as-icon in chrome
