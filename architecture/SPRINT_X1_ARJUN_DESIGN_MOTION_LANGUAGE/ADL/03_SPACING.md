# ADL-03 — Spacing Scale

## Purpose

One spacing ladder (`adl.space.*`) for chrome, forms, and panel padding. Prevents “magic margin” drift across Video / Audio / Design.

## Scale (4px base)

| Token | px | Rem @16 | Typical use |
|-------|----|---------|-------------|
| `adl.space.0` | 0 | 0 | Collapse |
| `adl.space.1` | 4 | 0.25 | Icon-to-label gap Compact |
| `adl.space.2` | 8 | 0.5 | Inline control gaps |
| `adl.space.3` | 12 | 0.75 | Default Compact padding unit |
| `adl.space.4` | 16 | 1 | Comfort padding, form rows |
| `adl.space.5` | 20 | 1.25 | Group separation Compact |
| `adl.space.6` | 24 | 1.5 | Panel section gaps |
| `adl.space.7` | 32 | 2 | Dialog body padding Comfort |
| `adl.space.8` | 40 | 2.5 | Major section breaks |
| `adl.space.9` | 48 | 3 | Empty-state vertical rhythm |
| `adl.space.10` | 64 | 4 | Rare page-level breathing |

**Rule:** Prefer tokens 1–7 in editing chrome. Tokens 8–10 only for empty/onboarding/settings pages.

## Density mapping

| Density | Control height | Panel padding | Stack gap |
|---------|----------------|---------------|-----------|
| Forge Compact | 28px | `space.3` | `space.2` |
| Forge Comfort | 32px | `space.4` | `space.3` |
| Forge Focus | 36px (few controls) | `space.5` | `space.4` |

## Layout insets

| Region | Compact | Comfort |
|--------|---------|---------|
| App shell edge | 0 (flush rails) | 0 |
| Toolbar inner | `space.2` vertical / `space.3` horizontal | `space.3` / `space.4` |
| Inspector property row | `space.2` vertical | `space.3` |
| Dialog | `space.6` | `space.7` |
| Notification | `space.3` | `space.4` |

## Negative space rules

1. Do not invent 6px / 10px / 14px gaps—snap to scale.
2. Separate **sibling** controls with `space.2`; separate **groups** with `space.5`+.
3. Canvas gutters to chrome ≥ `space.0` (shared edge) but interactive hit targets inset ≥ `space.1` from dead edges.
4. Empty states center content with vertical `space.9` minimum above fold.

## Compliance checklist

- [ ] All spacing from `adl.space.*`
- [ ] Density mode respected
- [ ] Groups vs siblings visually distinct
