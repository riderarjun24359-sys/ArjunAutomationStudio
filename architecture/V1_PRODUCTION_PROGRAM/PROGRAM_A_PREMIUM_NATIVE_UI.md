# Program A — Premium Native UI

## Stack

- **Vite + React 19 + TypeScript** in `apps/studio`
- Thin adapters in `apps/studio/src/adapters/` consume headless modules
- Domain logic stays in `src/*` (no React inside packages)

## Screens delivered

| Surface | Route |
|---------|-------|
| Studio Home | `/` |
| Creator Hub | `/creator` |
| Workspace Shell | `/workspace` |
| Premium Timeline | `/workspace/timeline` |
| Premium Canvas | `/workspace/canvas` |
| Premium Mixer | `/workspace/mixer` |
| Marketplace | `/marketplace` |
| Portfolio | `/portfolio` |
| Analytics | `/analytics` |
| Settings | `/settings` |

## ADL / AML

- Forge Night palette (Vault Ink, Rail Graphite, Signal Ember, Precision Cyan)
- Typography: Syne (display), DM Sans (rail), IBM Plex Mono (timecode)
- Motion: forge-in page transition, playhead pulse, artboard settle
- Keyboard: focus-visible rings; nav is tab-accessible; hints for ⌘K / tool focus

## Headless wiring

`createStudioFacade` + `createVisionFlow` register surfaces and vision routes. UI never reimplements editing/economy engines.
