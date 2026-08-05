import type { HealthMonitor } from "../../kernel/health-monitor/health-monitor.js";
import type { AggregateHealth, HealthReport } from "../../kernel/types.js";
import type { CollaborationRegistry } from "../collaboration-registry/collaboration-registry.js";
import type { PresenceService } from "../presence-service/presence-service.js";
import type { TeamWorkspaceManager } from "../team-workspace-manager/team-workspace-manager.js";
import type { CollaborationLifecycle } from "../types.js";

export interface CollaborationHealthMonitor {
  registerProbes(): void;
  check(): Promise<AggregateHealth>;
  probeLocal(): readonly HealthReport[];
  listComponents(): readonly string[];
}

export interface CollaborationHealthMonitorDeps {
  readonly kernelHealth: HealthMonitor;
  readonly lifecycle: () => CollaborationLifecycle;
  readonly registry: CollaborationRegistry;
  readonly team: TeamWorkspaceManager;
  readonly presence: PresenceService;
}

const COMPONENT_IDS = [
  "collaboration",
  "collaboration-registry",
  "collaboration-team",
  "collaboration-presence",
] as const;

/**
 * Collaboration Health Monitor — probes + kernel Health registration.
 */
export function createCollaborationHealthMonitor(
  deps: CollaborationHealthMonitorDeps,
): CollaborationHealthMonitor {
  const { kernelHealth, lifecycle, registry, team, presence } = deps;

  function localProbes(): Array<[string, () => boolean]> {
    return [
      [
        "collaboration",
        () => lifecycle() === "booted" || lifecycle() === "created",
      ],
      ["collaboration-registry", () => typeof registry.list === "function"],
      ["collaboration-team", () => typeof team.listMembers === "function"],
      ["collaboration-presence", () => typeof presence.list === "function"],
    ];
  }

  return {
    registerProbes() {
      for (const [id, ok] of localProbes()) {
        if (!kernelHealth.listComponents().includes(id)) {
          kernelHealth.register(id, () => {
            const healthy = ok();
            const status =
              !healthy || lifecycle() === "shutdown" ? "unhealthy" : "healthy";
            return {
              componentId: id,
              status,
              message: status === "healthy" ? "ok" : status,
              checkedAt: new Date(),
              details: {
                collaborationLifecycle: lifecycle(),
                contextCount: registry.size(),
                memberCount: team.size(),
                presenceCount: presence.size(),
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
