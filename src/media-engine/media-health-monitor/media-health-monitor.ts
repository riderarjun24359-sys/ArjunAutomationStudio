import type { HealthMonitor } from "../../kernel/health-monitor/health-monitor.js";
import type { AggregateHealth, HealthReport } from "../../kernel/types.js";
import type { BackgroundProcessingQueue } from "../background-processing-queue/background-processing-queue.js";
import type { FormatRegistry } from "../format-registry/format-registry.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaEngineLifecycle } from "../types.js";

export interface MediaHealthMonitor {
  registerProbes(): void;
  check(): Promise<AggregateHealth>;
  probeLocal(): readonly HealthReport[];
  listComponents(): readonly string[];
}

export interface MediaHealthMonitorDeps {
  kernelHealth: HealthMonitor;
  lifecycle: () => MediaEngineLifecycle;
  mediaRegistry: MediaRegistry;
  formats: FormatRegistry;
  queue: BackgroundProcessingQueue;
}

const COMPONENT_IDS = [
  "media-engine",
  "media-registry",
  "format-registry",
  "media-queue",
] as const;

/**
 * Media Health Monitor — probes + register with kernel Health Monitor.
 */
export function createMediaHealthMonitor(
  deps: MediaHealthMonitorDeps,
): MediaHealthMonitor {
  const { kernelHealth, lifecycle, mediaRegistry, formats, queue } = deps;

  function localProbes(): Array<[string, () => boolean]> {
    return [
      [
        "media-engine",
        () => lifecycle() === "booted" || lifecycle() === "created",
      ],
      ["media-registry", () => typeof mediaRegistry.list === "function"],
      ["format-registry", () => formats.size() >= 0],
      ["media-queue", () => typeof queue.list === "function"],
    ];
  }

  return {
    registerProbes() {
      for (const [id, ok] of localProbes()) {
        if (!kernelHealth.listComponents().includes(id)) {
          kernelHealth.register(id, () => {
            const healthy = ok();
            const failed = queue.list({ status: "failed" }).length;
            const status =
              !healthy
                ? "unhealthy"
                : failed > 10
                  ? "degraded"
                  : "healthy";
            return {
              componentId: id,
              status,
              message: status === "healthy" ? "ok" : status,
              checkedAt: new Date(),
              details: {
                mediaEngineLifecycle: lifecycle(),
                mediaCount: mediaRegistry.size(),
                formatCount: formats.size(),
                queued: queue.size({ status: "queued" }),
                failed,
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
