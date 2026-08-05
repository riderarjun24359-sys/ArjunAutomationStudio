import type { HealthMonitor } from "../../kernel/health-monitor/health-monitor.js";
import type { AggregateHealth, HealthReport } from "../../kernel/types.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { AssetSearchIndex } from "../asset-search-index/asset-search-index.js";
import type { ExportQueue } from "../export-queue/export-queue.js";
import type { ImportQueue } from "../import-queue/import-queue.js";
import type { ProjectRegistry } from "../project-registry/project-registry.js";
import type { FoundationLifecycle } from "../types.js";

export interface AssetHealthMonitor {
  /** Register foundation probes on the kernel health monitor */
  registerProbes(): void;
  /** Run aggregate check via kernel health monitor */
  check(): Promise<AggregateHealth>;
  /** Local snapshot of foundation-specific probe results */
  probeLocal(): readonly HealthReport[];
  listComponents(): readonly string[];
}

export interface AssetHealthMonitorDeps {
  kernelHealth: HealthMonitor;
  lifecycle: () => FoundationLifecycle;
  projects: ProjectRegistry;
  assets: AssetRegistry;
  search: AssetSearchIndex;
  importQueue: ImportQueue;
  exportQueue: ExportQueue;
}

const COMPONENT_IDS = [
  "project-asset-foundation",
  "project-registry",
  "asset-registry",
  "asset-search-index",
  "import-queue",
  "export-queue",
] as const;

/**
 * Asset Health Monitor — probes/aggregate health for foundation services;
 * registers with kernel Health Monitor.
 */
export function createAssetHealthMonitor(
  deps: AssetHealthMonitorDeps,
): AssetHealthMonitor {
  const {
    kernelHealth,
    lifecycle,
    projects,
    assets,
    search,
    importQueue,
    exportQueue,
  } = deps;

  function localProbes(): Array<[string, () => boolean]> {
    return [
      [
        "project-asset-foundation",
        () => lifecycle() === "booted" || lifecycle() === "created",
      ],
      ["project-registry", () => typeof projects.list === "function"],
      ["asset-registry", () => typeof assets.list === "function"],
      ["asset-search-index", () => typeof search.search === "function"],
      ["import-queue", () => typeof importQueue.list === "function"],
      ["export-queue", () => typeof exportQueue.list === "function"],
    ];
  }

  return {
    registerProbes() {
      for (const [id, ok] of localProbes()) {
        if (!kernelHealth.listComponents().includes(id)) {
          kernelHealth.register(id, () => {
            const healthy = ok();
            return {
              componentId: id,
              status: healthy ? "healthy" : "unhealthy",
              message: healthy ? "ok" : "check failed",
              checkedAt: new Date(),
              details: {
                foundationLifecycle: lifecycle(),
                projectCount: projects.size(),
                assetCount: assets.size(),
                searchIndexSize: search.size(),
                importQueued: importQueue.list({ status: "queued" }).length,
                exportQueued: exportQueue.list({ status: "queued" }).length,
              },
            };
          });
        }
      }
    },

    check() {
      return kernelHealth.checkAll();
    },

    probeLocal() {
      return Object.freeze(
        localProbes().map(([id, ok]) => {
          const healthy = ok();
          const report: HealthReport = {
            componentId: id,
            status: healthy ? "healthy" : "unhealthy",
            message: healthy ? "ok" : "check failed",
            checkedAt: new Date(),
          };
          return report;
        }),
      );
    },

    listComponents() {
      return Object.freeze([...COMPONENT_IDS]);
    },
  };
}
