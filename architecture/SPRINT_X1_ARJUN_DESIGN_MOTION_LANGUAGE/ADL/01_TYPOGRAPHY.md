# ADL-01 — Typography System

## Purpose

A durable type ladder optimized for long creative sessions, dense inspectors, and clear enterprise reading—not marketing poster typography as the app default.

## Conceptual families

| Token | Role | Character |
|-------|------|-----------|
| `adl.type.forge-display` | Rare brand / onboarding hero | Distinctive display with measured contrast; never Inter/Roboto/Arial/system as brand face |
| `adl.type.rail-sans` | UI chrome, labels, menus, buttons | Neutral geometric sans with open counters; excellent at 11–14px |
| `adl.type.timecode-mono` | Timecode, IDs, hex, numeric steppers | Tabular figures, monospaced; used wherever alignment of digits matters |
| `adl.type.prose` | Longer help, review comments, policy | Slightly higher x-height readable sans or humanist; max line length enforced |

Implementation may select concrete fonts later; **family roles and scales are fixed**. Avoid default UI stacks as the brand signal.

## Type scale (`adl.type.size.*`)

Base unit assumes 16px root for rem mapping; studio chrome may render at effective 12–14px for Compact.

| Token | Size (px) | Line height | Tracking | Use |
|-------|-----------|-------------|----------|-----|
| `adl.type.size.micro` | 10 | 14 | +0.02em | Badges, dense meters (Compact only; never sole status) |
| `adl.type.size.caption` | 11 | 16 | +0.01em | Meta, timestamps, helper |
| `adl.type.size.ui` | 12 | 18 | 0 | Default chrome Compact |
| `adl.type.size.body` | 13 | 20 | 0 | Comfort body, dialogs |
| `adl.type.size.label` | 12 | 16 | +0.04em | Uppercase section labels (sentence case preferred; all-caps only for rail labels ≤14 chars) |
| `adl.type.size.title-sm` | 14 | 20 | −0.01em | Panel titles |
| `adl.type.size.title` | 16 | 24 | −0.015em | Dialog / page titles |
| `adl.type.size.title-lg` | 20 | 28 | −0.02em | Workspace welcome |
| `adl.type.size.display` | 28 | 34 | −0.025em | Onboarding / brand moments only |
| `adl.type.size.display-xl` | 36 | 42 | −0.03em | Marketing-adjacent surfaces only |

## Weight ladder

| Token | Weight | Use |
|-------|--------|-----|
| `adl.type.weight.regular` | 400 | Body, most UI |
| `adl.type.weight.medium` | 500 | Labels, selected nav |
| `adl.type.weight.semibold` | 600 | Titles, primary buttons |
| `adl.type.weight.bold` | 700 | Rare emphasis; never for long paragraphs |

## Numeric & timecode rules

- Timecode, frame numbers, waveform dB, and currency ledgers use `adl.type.timecode-mono` with **tabular lining figures**.
- Fractional values in property editors align on decimal where shown.
- Never mix proportional digits in a column of times.

## Hierarchy rules

1. One display size per viewport maximum (usually none in editing workspaces).
2. Panel titles = `title-sm` / semibold; content never larger than title inside a panel.
3. Destructive actions do not rely on bold alone—pair with Alert Coral + label.
4. Max prose measure: **68 characters** Comfort, **72** Focus help; inspectors use short labels + values, not paragraphs.

## Localization readiness

- Assume +30% string growth for UI chrome; truncate with ellipsis + tooltip for single-line labels.
- No text baked into icons for critical meaning.
- Line height must remain ≥1.35 for body in Comfort/Focus.

## Compliance checklist

- [ ] Uses scale tokens, not arbitrary px
- [ ] Mono for timecode/IDs
- [ ] No Inter/Roboto/Arial as brand display
- [ ] Compact density does not drop below caption for essential status
