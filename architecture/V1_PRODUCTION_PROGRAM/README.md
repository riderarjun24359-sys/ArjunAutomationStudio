# V1 Production Program

**Version:** `1.0.0-rc.2`  
**Flag:** `v1.production.program`  
**Gate:** `createV1ProductionGate` (`src/v1-production/`)  
**UI:** `apps/studio` (Vite + React + TypeScript, Arjun Forge / ADL)

## Purpose

Convert the headless engineering foundation (Olympus + Phoenix) into a **shippable Product UI V1 RC** with deepened professional editing and enterprise composition — without payment gateways or parallel domain rewrites.

## Vision flow (wired end-to-end)

Learn → Create → Collaborate → Deliver → Publish → Build Portfolio → Sell → Grow

Mapped in `createVisionFlow()` and navigable in the Forge shell.

## Quality rule

Every feature must be **Beautiful · Fast · Reliable · Useful · Maintainable**. Fail any → redesign.

## Programs

| Program | Doc | Status |
|---------|-----|--------|
| A — Premium Native UI | [PROGRAM_A_PREMIUM_NATIVE_UI.md](./PROGRAM_A_PREMIUM_NATIVE_UI.md) | Delivered (navigable Forge shell) |
| B — Professional Editing | [PROGRAM_B_PROFESSIONAL_EDITING.md](./PROGRAM_B_PROFESSIONAL_EDITING.md) | Vertical slices delivered; GPU/realtime backlog noted |
| C — Creator Platform | [PROGRAM_C_CREATOR_PLATFORM.md](./PROGRAM_C_CREATOR_PLATFORM.md) | UI + domain polish (simulated commerce) |
| D — Enterprise | [PROGRAM_D_ENTERPRISE.md](./PROGRAM_D_ENTERPRISE.md) | Compose collab + org + ABAC |
| E — Launch Readiness | [PROGRAM_E_LAUNCH_READINESS.md](./PROGRAM_E_LAUNCH_READINESS.md) | Gates + RC prep |

Also: [QUALITY_GATES.md](./QUALITY_GATES.md) · [RELEASE_PLAN.md](./RELEASE_PLAN.md)

## How to run the app

```bash
npm run dev:studio
```

Opens Vite on http://localhost:5173 — Studio Home and all Program A surfaces.

## Relationship to Phoenix

Project Phoenix remains the **Domain Platform V1.0 RC** harness (`1.0.0-rc.1` gate, docs under `architecture/PROJECT_PHOENIX_V1_READINESS/`). This program **does not wipe** Phoenix; it adds Product UI and pro-domain slices on top, versioned `1.0.0-rc.2`.

## Phoenix findings included

- Domain score ~82/100 for headless RC; product UI was the primary gap — addressed here.
- Payments must stay absent — enforced in V1 gate + marketplace UI copy.
- ADL/AML contractual tokens — implemented as CSS variables in `apps/studio/src/styles/adl.css`.
