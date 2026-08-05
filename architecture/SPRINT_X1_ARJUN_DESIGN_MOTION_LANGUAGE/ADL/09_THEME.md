# ADL-09 — Theme System

## Purpose

Themes re-skin role tokens without changing interaction grammar. Aligns with Sprint 12 theme preferences conceptually.

## Official themes

| Theme ID | Token set | Default for |
|----------|-----------|-------------|
| `adl.theme.forge-night` | Dark Vault / Rail / Ember | Editing workspaces |
| `adl.theme.forge-day` | Day grounds / ink text | Review, docs-like settings |
| `adl.theme.forge-hc` | High Contrast (borders ≥2px, max text contrast) | A11y preference |
| `adl.theme.forge-focus` | Night + dimmed non-stage chrome | Present / fullscreen |

## Theme switching rules

1. Switch is instantaneous for color roles; optional `aml.duration.theme` ≤ 120ms fade on large fills only.
2. User preference persists per profile; enterprise may lock theme.
3. Workspace kind does **not** force a different brand accent—only content tools change.
4. Charts/waveforms must provide theme-aware series colors from Content Hue Ring + semantic tokens.

## What themes may change

- Role color mappings, scrim opacity, shadow strength, hairline contrast.

## What themes must not change

- Spacing scale, type scale roles, motion durations (except reduced-motion), component anatomy, keyboard bindings, elevation meaning.

## Custom / brand kits (enterprise)

Enterprise brand kits may replace **Signal Ember** with an approved `adl.color.brand-primary` **only if**:

- Contrast floors still pass.
- Semantic jade/coral/amber remain untouched.
- Accent scarcity rule remains (one primary).

## Compliance checklist

- [ ] All four themes specified via role tokens
- [ ] No layout changes disguised as theme
- [ ] HC theme removes soft-shadow dependence
