import type {
  AggregateHealth,
  HealthReport,
  HealthStatus,
  KernelComponentId,
} from "../types.js";

/**
 * Health monitor — aggregates health from registered kernel components.
 */

export type HealthProbe = () => HealthReport | Promise<HealthReport>;

export interface HealthMonitor {
  register(componentId: KernelComponentId | string, probe: HealthProbe): void;
  unregister(componentId: KernelComponentId | string): boolean;
  check(componentId: KernelComponentId | string): Promise<HealthReport>;
  checkAll(): Promise<AggregateHealth>;
  listComponents(): readonly string[];
  clear(): void;
}

function rank(status: HealthStatus): number {
  switch (status) {
    case "healthy":
      return 0;
    case "degraded":
      return 1;
    case "unknown":
      return 2;
    case "unhealthy":
      return 3;
    default:
      return 2;
  }
}

function aggregateStatus(reports: readonly HealthReport[]): HealthStatus {
  if (reports.length === 0) {
    return "unknown";
  }
  let worst: HealthStatus = "healthy";
  for (const report of reports) {
    if (rank(report.status) > rank(worst)) {
      worst = report.status;
    }
  }
  return worst;
}

export function createHealthMonitor(): HealthMonitor {
  const probes = new Map<string, HealthProbe>();

  return {
    register(componentId, probe) {
      if (probes.has(componentId)) {
        throw new Error(`Health probe already registered: ${componentId}`);
      }
      probes.set(componentId, probe);
    },

    unregister(componentId) {
      return probes.delete(componentId);
    },

    async check(componentId) {
      const probe = probes.get(componentId);
      if (!probe) {
        return {
          componentId,
          status: "unknown",
          message: "No probe registered",
          checkedAt: new Date(),
        };
      }
      return probe();
    },

    async checkAll() {
      const components: HealthReport[] = [];
      for (const [componentId, probe] of probes) {
        try {
          components.push(await probe());
        } catch (error) {
          components.push({
            componentId,
            status: "unhealthy",
            message:
              error instanceof Error ? error.message : "Probe threw an error",
            checkedAt: new Date(),
          });
        }
      }
      return {
        status: aggregateStatus(components),
        components: Object.freeze(components),
        checkedAt: new Date(),
      };
    },

    listComponents() {
      return Object.freeze([...probes.keys()]);
    },

    clear() {
      probes.clear();
    },
  };
}

export function healthyProbe(
  componentId: KernelComponentId | string,
  message = "ok",
): HealthProbe {
  return () => ({
    componentId,
    status: "healthy",
    message,
    checkedAt: new Date(),
  });
}
