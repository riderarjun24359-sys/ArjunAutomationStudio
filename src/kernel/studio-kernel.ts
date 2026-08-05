import {
  createConfigurationRegistry,
  type ConfigurationRegistry,
} from "./configuration-registry/configuration-registry.js";
import { createEventBus, type EventBus } from "./event-bus/event-bus.js";
import {
  createFeatureFlagSystem,
  type FeatureFlagSystem,
} from "./feature-flags/feature-flags.js";
import {
  createHealthMonitor,
  healthyProbe,
  type HealthMonitor,
} from "./health-monitor/health-monitor.js";
import {
  createModuleRegistry,
  seedCoreModulePlaceholders,
  type ModuleRegistry,
} from "./module-registry/module-registry.js";
import {
  createNavigationRegistry,
  seedDefaultNavigationRegions,
  type NavigationRegistry,
} from "./navigation-registry/navigation-registry.js";
import {
  createPluginRegistry,
  type PluginRegistry,
} from "./plugin-registry/plugin-registry.js";
import {
  createSharedServiceRegistry,
  type SharedServiceRegistry,
} from "./shared-service-registry/shared-service-registry.js";
import type { AggregateHealth } from "./types.js";
import {
  createWorkspaceRegistry,
  type WorkspaceRegistry,
} from "./workspace-registry/workspace-registry.js";

export const KERNEL_VERSION = "0.1.0";

export type KernelLifecycle = "created" | "booted" | "shutdown";

export interface StudioKernelOptions {
  readonly seedDefaults?: boolean;
}

export interface StudioKernel {
  readonly version: string;
  readonly lifecycle: KernelLifecycle;
  readonly modules: ModuleRegistry;
  readonly workspaces: WorkspaceRegistry;
  readonly navigation: NavigationRegistry;
  readonly events: EventBus;
  readonly services: SharedServiceRegistry;
  readonly plugins: PluginRegistry;
  readonly featureFlags: FeatureFlagSystem;
  readonly config: ConfigurationRegistry;
  readonly health: HealthMonitor;
  boot(): void;
  shutdown(reason?: string): void;
  checkHealth(): Promise<AggregateHealth>;
}

/**
 * Studio Kernel facade — composes and boots all kernel registries.
 * Single entry point for M0 / TL2 substrate (Sprint 10).
 */
export function createStudioKernel(
  options: StudioKernelOptions = {},
): StudioKernel {
  const seedDefaults = options.seedDefaults !== false;

  const modules = createModuleRegistry();
  const workspaces = createWorkspaceRegistry();
  const navigation = createNavigationRegistry();
  const events = createEventBus();
  const services = createSharedServiceRegistry();
  const plugins = createPluginRegistry();
  const featureFlags = createFeatureFlagSystem();
  const config = createConfigurationRegistry();
  const health = createHealthMonitor();

  let lifecycle: KernelLifecycle = "created";

  const kernel: StudioKernel = {
    version: KERNEL_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    modules,
    workspaces,
    navigation,
    events,
    services,
    plugins,
    featureFlags,
    config,
    health,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Kernel already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error("Kernel has been shut down; create a new instance");
      }

      if (seedDefaults) {
        seedCoreModulePlaceholders(modules);
        seedDefaultNavigationRegions(navigation);

        if (!featureFlags.has("kernel.diagnostics")) {
          featureFlags.define({
            key: "kernel.diagnostics",
            description: "Emit extra diagnostic events from the kernel",
            defaultEnabled: false,
          });
        }

        if (!config.has("kernel.name")) {
          config.define({
            key: "kernel.name",
            description: "Display name for this kernel instance",
            defaultValue: "Arjun Automation Studio Kernel",
          });
        }

        if (!config.has("kernel.environment")) {
          config.define({
            key: "kernel.environment",
            description: "Logical environment label",
            defaultValue: "development",
          });
        }
      }

      registerDefaultHealthProbes(kernel);
      wireKernelEventBridges(kernel);

      lifecycle = "booted";
      events.publish("kernel.booted", { version: KERNEL_VERSION });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Kernel is not booted");
      }
      events.publish("kernel.shutdown", reason ? { reason } : {});
      events.clear();
      plugins.clear();
      services.clear();
      health.clear();
      lifecycle = "shutdown";
    },

    checkHealth() {
      return health.checkAll();
    },
  };

  return kernel;
}

function registerDefaultHealthProbes(kernel: StudioKernel): void {
  const probes: Array<[string, () => boolean]> = [
    ["module-registry", () => kernel.modules.size() >= 0],
    ["workspace-registry", () => kernel.workspaces.size() >= 0],
    ["navigation-registry", () => kernel.navigation.listRegions().length >= 0],
    ["event-bus", () => true],
    ["shared-service-registry", () => kernel.services.listIds().length >= 0],
    ["plugin-registry", () => true],
    ["feature-flags", () => true],
    ["configuration-registry", () => true],
  ];

  for (const [id, ok] of probes) {
    if (!kernel.health.listComponents().includes(id)) {
      kernel.health.register(id, () => {
        const status = ok() ? "healthy" : "unhealthy";
        return {
          componentId: id,
          status,
          message: status === "healthy" ? "ok" : "check failed",
          checkedAt: new Date(),
          details: { lifecycle: kernel.lifecycle },
        };
      });
    }
  }

  if (!kernel.health.listComponents().includes("health-monitor")) {
    kernel.health.register("health-monitor", healthyProbe("health-monitor"));
  }
}

function wireKernelEventBridges(kernel: StudioKernel): void {
  kernel.plugins.onLifecycle((plugin, from, to) => {
    if (from === to) {
      return;
    }
    kernel.events.publish("plugin.lifecycle", {
      pluginId: plugin.id,
      from,
      to,
    });
  });
}
