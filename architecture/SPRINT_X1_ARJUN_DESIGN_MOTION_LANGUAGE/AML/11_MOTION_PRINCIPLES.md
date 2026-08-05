# AML-11 — Motion Principles

## Purpose

Arjun Motion Language treats motion as **studio cadence**—editorial timing, spatial honesty, and performance respect—not entertainment bounce.

## Principles

### 1. Cadence over decoration
Motion communicates structure change (panel open, workspace switch, drop accept). If it does not clarify, omit it.

### 2. Spatial honesty
Elements move from where they were to where they go. No teleport with fake fades for docked panels. Modals may fade+scale slightly; docks slide on their axis.

### 3. Content stillness
Timeline frames, waveforms, and artboards do not bounce when chrome animates. Playhead motion is functional, not eased into “juice.”

### 4. Interruptibility
Animations must be cancelable by the next user input. Never queue long choreographies.

### 5. One motion authority
Use AML duration + easing tokens only. No ad-hoc cubic-beziers per screen.

### 6. Reduced motion is first-class
When `prefers-reduced-motion` (or Studio preference) is on: opacity/color cross-fades ≤ 80ms or instant snap; no large translates/springs.

### 7. Performance budget coupling
Motion must obey EXP-37. Prefer compositor-friendly transforms/opacity. Never animate layout width of the timeline during scrubbing.

## Motion verbs (vocabulary)

| Verb | Meaning |
|------|---------|
| **Snap** | ≤100ms micro feedback |
| **Rail** | Axis-aligned dock/panel slide |
| **Forge-in / Forge-out** | Modal/popover enter/exit |
| **Cadence** | Workspace-level transition |
| **Pulse** | Attention for success/error (finite, not infinite) |
| **Lift** | Drag pickup elevation |

## Compliance checklist

- [ ] Principle 1–7 respected
- [ ] Tokens from AML-12/13/14 only
- [ ] Reduced-motion path present
