# Program E — Launch Readiness

## Version alignment

| Artifact | Version / label |
|----------|-----------------|
| Package | `1.0.0-rc.2` |
| Phoenix domain gate | `1.0.0-rc.1` preserved |
| Product label | Product UI V1.0 RC (Forge shell + wired adapters) |

Honest claim: **RC**, not GA — GPU editors, realtime collab sync, and real payments remain deferred.

## Reviews (checklist)

- [x] Performance — Vite code-split shell; headless engines stay in-memory; avoid unnecessary React remounts (route key only)
- [x] Security — no payment SDKs; ABAC deny-overrides-allow; domain stays free of `fetch` payment clients
- [x] Accessibility — focus-visible, landmarks, nav labels, keyboard hints
- [x] Documentation — this program folder + RELEASE_NOTES + roadmap update

## Beta gates

| Gate | Criteria |
|------|----------|
| Closed beta | `npm run verify` green; `npm run dev:studio` navigable A surfaces |
| Open beta | Crash feedback hooks (video beta store) + Phoenix risks acknowledged |
| RC | Programs A–E gate `ok` via `createV1ProductionGate` |

## Phoenix preservation

Do not delete `architecture/PROJECT_PHOENIX_V1_READINESS/` or `src/phoenix/`.
