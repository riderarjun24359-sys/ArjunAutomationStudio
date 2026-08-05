# AML-19 — Loading Motion

## Purpose

Loading communicates progress without stealing focus from creative work.

## Patterns

| Pattern | Token / Spec | When |
|---------|--------------|------|
| **Pulse bar** | Ember determinate bar, linear | Known % jobs (export, proxy) |
| **Cadence spinner** | 12px / 16px arc, period 1000ms, cyan/ember dual tick | Unknown short waits < 3s |
| **Skeleton rail** | Shimmer on vault-2 blocks, period 1200ms, subtle | Panels hydrating |
| **Timeline placeholder** | Static grey clips (no shimmer on large timelines) | 10k+ clip hydrate |
| **Background sync dot** | Status bar jade/amber pulse 900ms | Autosave / sync |

## Rules

1. If wait < **150ms**, show nothing (avoid flicker)—unless blocking modal already open.
2. If wait > **150ms**, show local indicator near the initiating control.
3. If wait > **1s**, add textual status (“Building proxies…”).
4. If wait > **5s**, offer cancel when cancelable.
5. Global full-screen loaders are **forbidden** during editing except fatal boot.
6. Shimmer must be low contrast (≤ 10% lightness swing) and disabled under reduced motion (static skeleton).
7. Never block the timeline playhead rendering with spinner overlays on the canvas center during playback.

## Compliance checklist

- [ ] Delay thresholds honored
- [ ] Determinate when % known
- [ ] Reduced-motion static skeletons
