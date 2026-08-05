# AML-15 — Workspace Transition Rules

## Purpose

Unified Creative Project hosts Video / Audio / Design. Switching must feel like changing **benches in the same Forge**, not loading a new product.

## Transition model: Cadence Crossfade

| Phase | Timing | Behavior |
|-------|--------|----------|
| 1. Outgoing tools | 0–120ms | Toolbars/inspectors of leaving workspace fade (`quick` + `forge-in`) |
| 2. Shared shell hold | — | App rail, project title, status remain still |
| 3. Incoming stage | 80–280ms | New canvas fades/slides 8px max on depth axis (`cadence`) |
| 4. Incoming tools | 160–280ms | Inspector/timeline for new kind forge-in |

Total perceived ≤ **280ms** (`aml.duration.cadence`).

## Rules

1. **Do not** unmount shared shell chrome with animation.
2. Preserve project context banner; only workspace-specific regions transition.
3. If session restore / heavy hydrate needed, show AML-19 skeleton on stage—do not extend cadence beyond 280ms of motion; loading continues statically.
4. Back/forward between recent workspaces uses same cadence (no directional slide wars).
5. Reduced motion: hard cut between tool regions; keep focus on equivalent landmark.

## Focus management

- Move focus to the incoming workspace’s primary landmark (stage or timeline) unless user was in a shared dialog.
- Announce: “Video workspace”, “Audio workspace”, or “Design workspace” via live region (EXP-36).

## Compliance checklist

- [ ] Shared shell still
- [ ] ≤280ms motion
- [ ] Focus + announcement defined
