# ADL-04 — Elevation System

## Purpose

Elevation expresses **stacking and modality** in the Forge shell without Material-style multi-shadow card stacks. Prefer tonal lift + razor borders; shadows are sparse and soft.

## Elevation levels

| Token | Intent | Night treatment | Day treatment |
|-------|--------|-----------------|---------------|
| `adl.elev.0` | Canvas / recessed | vault-1, no shadow | darker canvas wash |
| `adl.elev.1` | Panel flush | vault-2 + 1px border subtle | white + 1px border |
| `adl.elev.2` | Docked rail / toolbar | rail-3 + top/bottom hairline | `#E9EEF4` + hairline |
| `adl.elev.3` | Floating popover / menu | rail-3 + soft shadow S | white + shadow S |
| `adl.elev.4` | Modal dialog | rail-3/4 + shadow M + scrim | white + shadow M + scrim |
| `adl.elev.5` | Critical system banner | rail-4 + left ember/coral bar | same semantics |

## Shadow recipes (conceptual)

Shadows use cool graphite, never colored glow for elevation.

| Token | Spec concept |
|-------|--------------|
| `adl.shadow.S` | `0 4px 12px` @ 28% black (Night) / 12% (Day), y-bias down |
| `adl.shadow.M` | `0 12px 32px` @ 40% / 16% |
| `adl.shadow.scrim` | `#0B0D10` @ 55% Night / `#1A222E` @ 35% Day |

## Rules

1. **No card elevation inside timeline/canvas** for clips—clips use content hue + border, not drop shadows.
2. Menus/popovers = elev.3; dialogs = elev.4; never elev.5 for routine UI.
3. Stacking context: scrim < dialog < toast. Toasts do not dim the world (no scrim).
4. High Contrast theme: replace soft shadows with **2px** strong borders; shadows optional off.
5. Prefer **1px hairline separators** over shadow between sibling docked panels.

## Z-index bands (conceptual)

| Band | Token | Range concept |
|------|-------|---------------|
| Canvas | `adl.z.canvas` | 0 |
| Shell chrome | `adl.z.shell` | 100 |
| Docked overlays | `adl.z.dock` | 200 |
| Popovers/menus | `adl.z.overlay` | 300 |
| Modal | `adl.z.modal` | 400 |
| Toast | `adl.z.toast` | 500 |
| A11y curtain / crash | `adl.z.system` | 600 |

## Compliance checklist

- [ ] Correct elev level for modality
- [ ] No decorative multi-layer glow
- [ ] HC theme border fallback defined
