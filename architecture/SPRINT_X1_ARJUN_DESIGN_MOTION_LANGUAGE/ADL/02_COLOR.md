# ADL-02 — Color System

## Purpose

A Forge palette: deep work canvases, graphite rails, scarce ember action, cyan precision, jade trust, coral alert. Original to Arjun—not purple SaaS, not Spectrum teal clones.

## Principles

1. **Accent scarcity** — Signal Ember appears for primary CTA, focus ring energy, and active tool highlight only.
2. **Content primacy** — Vault Ink / stage neutrals keep media readable; chrome never outshouts footage or artboards.
3. **Semantic stability** — Success/warning/error/info hues do not change meaning across themes.
4. **Contrast first** — All text/icon pairs meet ADL-10 contrast before aesthetic tuning.

## Core ramps (conceptual)

Values are **reference hex for specification**. Themes may shift within ±4 lightness for OLED/calibration, but hue families stay fixed.

### Neutrals — Rail Graphite / Vault Ink

| Token | Hex (Forge Night default) | Role |
|-------|---------------------------|------|
| `adl.color.vault-0` | `#0B0D10` | Deepest app void |
| `adl.color.vault-1` | `#12151A` | Canvas / timeline bed |
| `adl.color.vault-2` | `#1A1F27` | Panel body |
| `adl.color.rail-3` | `#242B35` | Raised rail / toolbar |
| `adl.color.rail-4` | `#323B48` | Hover chrome |
| `adl.color.rail-5` | `#4A5565` | Borders strong |
| `adl.color.rail-6` | `#6B7787` | Icons muted |
| `adl.color.rail-7` | `#9AA5B5` | Secondary text |
| `adl.color.rail-8` | `#C9D1DC` | Primary text on dark |
| `adl.color.rail-9` | `#E8EDF4` | High emphasis text |
| `adl.color.forge-day-0` | `#F3F5F8` | Day theme app ground |
| `adl.color.forge-day-1` | `#FFFFFF` | Day elevated surface |
| `adl.color.forge-day-ink` | `#1A222E` | Day primary text |

### Accent — Signal Ember (primary brand action)

| Token | Hex | Role |
|-------|-----|------|
| `adl.color.ember-400` | `#FF8A4C` | Hover / bright accent on dark |
| `adl.color.ember-500` | `#E86A2B` | **Primary** CTA fill / key accent |
| `adl.color.ember-600` | `#C4531C` | Pressed |
| `adl.color.ember-700` | `#9A3F14` | Text on light surfaces |

Ember is warm **copper-orange**, not candy coral and not Material orange.

### Precision — Precision Cyan (measurement)

| Token | Hex | Role |
|-------|-----|------|
| `adl.color.cyan-400` | `#3DD6E0` | Snap guides, playhead ally marks |
| `adl.color.cyan-500` | `#1FB5C1` | Timecode emphasis, selected clip outline (secondary) |
| `adl.color.cyan-700` | `#0F6F78` | Text/link on day theme |

### Semantic

| Token | Hex | Role |
|-------|-----|------|
| `adl.color.jade-500` | `#2F9E6A` | Success, approved, synced |
| `adl.color.jade-300` | `#6BCF9A` | Success on dark |
| `adl.color.amber-500` | `#D4A017` | Warning, needs attention |
| `adl.color.coral-500` | `#E24B4A` | Error, destructive |
| `adl.color.coral-300` | `#F07A78` | Error on dark |
| `adl.color.info-500` | `#3B7DD8` | Informational (not brand) |

### Workspace content tints (non-chrome)

Track/layer color chips may use a **Content Hue Ring** of 12 hues at fixed chroma for differentiation only—never as brand chrome. Tokens: `adl.color.content-hue.00` … `11`.

## Role tokens (alias layer)

| Role token | Maps to (Night) | Maps to (Day) |
|------------|-----------------|---------------|
| `adl.role.bg.app` | vault-0 | forge-day-0 |
| `adl.role.bg.canvas` | vault-1 | `#E6E9EF` |
| `adl.role.bg.panel` | vault-2 | forge-day-1 |
| `adl.role.bg.rail` | rail-3 | `#E9EEF4` |
| `adl.role.border.subtle` | rail-4 @ 70% | `#D0D7E2` |
| `adl.role.border.strong` | rail-5 | `#A8B3C4` |
| `adl.role.text.primary` | rail-8 | forge-day-ink |
| `adl.role.text.secondary` | rail-7 | `#4A5565` |
| `adl.role.text.inverse` | vault-1 | forge-day-1 |
| `adl.role.action.primary` | ember-500 | ember-600 |
| `adl.role.focus` | cyan-400 + ember mix rule† | cyan-700 |
| `adl.role.success` | jade-300/500 | jade-500 |
| `adl.role.warning` | amber-500 | amber-500 |
| `adl.role.danger` | coral-300/500 | coral-500 |

† Focus ring: **2px Precision Cyan outer**, optional 1px ember inner on primary controls—see ADL-10.

## Forbidden patterns

- Purple / violet as primary brand accent.
- Gradients as large app backgrounds in editing workspaces.
- Using success green for “selected” or cyan for “error”.
- Low-contrast gray-on-gray icons for primary tools.

## Contrast floor (summary)

- Body text vs background ≥ **4.5:1**
- Large text / icons ≥ **3:1**
- Non-text UI affordances (borders of inputs) ≥ **3:1** against adjacent bg
- Disabled: opacity ≥ 0.4 on Night, with role token `adl.role.text.disabled` still ≥ 3:1 where meaning remains

## Compliance checklist

- [ ] Primary CTA uses ember role, not ad-hoc hue
- [ ] Canvas uses vault/day canvas roles
- [ ] Semantic colors only for their roles
- [ ] Contrast audited for Night + Day + High Contrast theme
