# Source — Studio Kernel

Sprint 10 implements the **Studio Kernel** (product module M0 / technical layer TL2 substrate) as the first application code in this repository.

## Package

- **Name:** `@arjun-automation-studio/kernel`
- **Entry:** `src/index.ts` → `src/kernel/`
- **Language:** TypeScript (strict)
- **Tests:** Vitest (`tests/unit`, `tests/integration`, `tests/architecture`)

## Kernel modules

| Module | Path | Role |
|--------|------|------|
| Studio Kernel facade | `kernel/studio-kernel.ts` | Boots and composes all registries |
| Module Registry | `kernel/module-registry/` | Product module metadata / capability placeholders |
| Workspace Registry | `kernel/workspace-registry/` | Conceptual workspace definitions & nesting |
| Navigation Registry | `kernel/navigation-registry/` | Conceptual IA regions/nodes (not UI) |
| Event Bus | `kernel/event-bus/` | In-process typed pub/sub |
| Shared Service Registry | `kernel/shared-service-registry/` | Kernel service locator |
| Plugin Registry | `kernel/plugin-registry/` | Plugin declaration & lifecycle hooks only |
| Feature Flag System | `kernel/feature-flags/` | In-memory flags with override |
| Configuration Registry | `kernel/configuration-registry/` | In-memory typed config get/set/override |
| Health Monitor | `kernel/health-monitor/` | Aggregate health from registered probes |

## Usage

```ts
import { createStudioKernel } from "@arjun-automation-studio/kernel";

const kernel = createStudioKernel();
kernel.boot();
const health = await kernel.checkHealth();
```

## Explicitly out of scope (Sprint 10)

Editor, Timeline, Marketplace, Asset library, AI features, Media processing, Authentication, Business modules (M1–M12 implementations), UI applications, Database, and real product APIs.

## Commands

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run verify
```

See also: [`architecture/SPRINT_10_STUDIO_KERNEL/`](../architecture/SPRINT_10_STUDIO_KERNEL/).
