import type { VisionFlow } from "./vision-flow.js";
import { createVisionFlow } from "./vision-flow.js";
import {
  V1_PRODUCTION_PHASE_FLAG,
  V1_PRODUCTION_SERVICE_IDS,
  V1_PRODUCTION_VERSION,
  type V1ProductionLifecycle,
} from "./types.js";

export type StudioSurfaceId =
  | "home"
  | "creator-hub"
  | "workspace"
  | "timeline"
  | "canvas"
  | "mixer"
  | "marketplace"
  | "portfolio"
  | "analytics"
  | "settings";

export interface StudioSurface {
  readonly id: StudioSurfaceId;
  readonly title: string;
  readonly path: string;
  readonly program: "A" | "C" | "D";
  readonly description: string;
}

export interface StudioFacade {
  readonly version: typeof V1_PRODUCTION_VERSION;
  readonly flag: typeof V1_PRODUCTION_PHASE_FLAG;
  lifecycle(): V1ProductionLifecycle;
  boot(): void;
  shutdown(): void;
  surfaces(): readonly StudioSurface[];
  surface(id: StudioSurfaceId): StudioSurface | undefined;
  visionFlow(): VisionFlow;
  /** Thin nav model for UI adapters — no React */
  primaryNav(): readonly { id: StudioSurfaceId; path: string; label: string }[];
}

const SURFACES: readonly StudioSurface[] = [
  {
    id: "home",
    title: "Studio Home",
    path: "/",
    program: "A",
    description: "Forge landing — recent projects and vision flow entry",
  },
  {
    id: "creator-hub",
    title: "Creator Hub",
    path: "/creator",
    program: "C",
    description: "Learn, templates, services, certifications",
  },
  {
    id: "workspace",
    title: "Workspace Shell",
    path: "/workspace",
    program: "A",
    description: "Unified Video / Audio / Design chrome",
  },
  {
    id: "timeline",
    title: "Premium Timeline",
    path: "/workspace/timeline",
    program: "A",
    description: "Video timeline workbench",
  },
  {
    id: "canvas",
    title: "Premium Canvas",
    path: "/workspace/canvas",
    program: "A",
    description: "Design canvas workbench",
  },
  {
    id: "mixer",
    title: "Premium Mixer",
    path: "/workspace/mixer",
    program: "A",
    description: "Audio mixer workbench",
  },
  {
    id: "marketplace",
    title: "Marketplace",
    path: "/marketplace",
    program: "C",
    description: "Catalog browse and simulated commerce",
  },
  {
    id: "portfolio",
    title: "Portfolio",
    path: "/portfolio",
    program: "C",
    description: "Public creator portfolio",
  },
  {
    id: "analytics",
    title: "Analytics",
    path: "/analytics",
    program: "C",
    description: "Earnings and growth signals",
  },
  {
    id: "settings",
    title: "Settings",
    path: "/settings",
    program: "D",
    description: "Preferences, enterprise, audit",
  },
];

export interface StudioFacadeOptions {
  readonly visionFlow?: VisionFlow;
}

/**
 * Headless studio surface registry — UI shells consume this via thin adapters.
 */
export function createStudioFacade(
  options: StudioFacadeOptions = {},
): StudioFacade {
  let life: V1ProductionLifecycle = "created";
  const vision = options.visionFlow ?? createVisionFlow();
  const byId = new Map(SURFACES.map((s) => [s.id, s]));

  return {
    version: V1_PRODUCTION_VERSION,
    flag: V1_PRODUCTION_PHASE_FLAG,
    lifecycle: () => life,
    boot() {
      if (life === "shutdown") {
        throw new Error("Studio facade already shut down");
      }
      life = "booted";
    },
    shutdown() {
      life = "shutdown";
    },
    surfaces: () => SURFACES,
    surface: (id) => byId.get(id),
    visionFlow: () => vision,
    primaryNav() {
      return SURFACES.filter((s) =>
        ["home", "creator-hub", "workspace", "marketplace", "portfolio", "analytics", "settings"].includes(
          s.id,
        ),
      ).map((s) => ({ id: s.id, path: s.path, label: s.title }));
    },
  };
}

export { V1_PRODUCTION_SERVICE_IDS };
