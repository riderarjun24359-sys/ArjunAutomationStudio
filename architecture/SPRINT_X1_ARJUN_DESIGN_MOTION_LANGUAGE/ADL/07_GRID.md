# ADL-07 — Grid System

## Purpose

Define shell geometry so Video / Audio / Design workspaces share one dock grammar.

## Shell regions

```
+---------------- app rail (top) ------------------+
| brand · project · workspace switch · utility     |
+----+-------------------------------+-------------+
|    |                               |             |
| S  |         STAGE / CANVAS        | INSPECTOR   |
| I  |                               |             |
| D  +-------------------------------+             |
| E  |     TIMELINE / MIXER / LAYERS |             |
|    |                               |             |
+----+-------------------------------+-------------+
| status · timecode · sync · health                |
+--------------------------------------------------+
```

## Columns & tracks

| Region | Default width | Min | Max | Resize |
|--------|---------------|-----|-----|--------|
| Left sidebar | 240px | 184px | 360px | Yes |
| Inspector | 280px | 240px | 420px | Yes |
| Timeline / bottom | 240px height | 160px | 55vh | Yes |
| Stage | flex remainder | 320px | — | — |

## Content grids

| Context | Columns | Gutter | Margin |
|---------|---------|--------|--------|
| Settings / admin | 12-col @ Comfort | `space.4` | `space.7` |
| Marketplace browse | 12-col | `space.4` | `space.6` |
| Inspector properties | 2-col label/value | `space.2` | `space.3` |
| Dialog | single column ≤ 480px content | — | `space.6` |

## Alignment rules

1. Toolbar icons snap to **4px** grid; controls align baselines across a toolbar.
2. Inspector labels column width fixed (e.g. 40%) for scanability.
3. Timeline ruler ticks align to time math, not CSS grid.
4. Nested panels inherit parent padding; do not double-pad.

## Breakpoints note

Grid collapse rules live in ADL-08. Desktop-first for Studio; mobile is companion review, not full edit.

## Compliance checklist

- [ ] Regions match shell map
- [ ] Min widths respected
- [ ] Inspector uses label/value grid
