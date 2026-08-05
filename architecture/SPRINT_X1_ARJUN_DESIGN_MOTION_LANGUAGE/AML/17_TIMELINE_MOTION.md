# AML-17 — Timeline Motion Rules

## Purpose

Timeline motion is **functional instrumentation**. Precision beats personality.

## Playhead

| Mode | Motion |
|------|--------|
| Playback | Linear mapping to time; no easing |
| Scrub (drag) | 1:1 pointer; `instant` |
| Frame step | Instant jump; optional 40ms cyan tick flash on ruler |
| Hover preview | Playhead ghost at 50% opacity; no spring |

## Zoom & pan

- Pinch/scroll zoom: follows input; inertia pan optional with `spring.snappy` damping, settle < 200ms.
- Double-click fit: `rail` 160ms ease on transform matrix only.
- Never animate clip DOM layout during zoom—use canvas/WebGL/virtualized layer transforms.

## Clips

| Action | Motion |
|--------|--------|
| Select | Border/handles appear in `snap` 80ms |
| Trim | Edge follows pointer; no ease |
| Ripple shift siblings | Instant model update; optional 80ms positional ease **only if** < 30 clips affected; else instant |
| Snap to grid | Magnetic ease-in last 6px using `snap` ease ≤ 80ms |
| Linked move | Same as primary; no staggered trail |

## Audio / Design analogs

- Mixer fader: pointer-linked; reset-to-0 uses `snappy` spring.
- Artboard zoom/pan: same rules as timeline zoom/pan.

## Performance

- Virtualize; do not animate offscreen clips.
- Cap simultaneous clip positional animations at **30**.

## Compliance checklist

- [ ] Playhead linear / instant under control
- [ ] Snap micro-only
- [ ] Perf caps respected
