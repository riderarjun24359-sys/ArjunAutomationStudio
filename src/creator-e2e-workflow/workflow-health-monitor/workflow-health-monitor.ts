import type { HealthMonitor } from "../../kernel/health-monitor/health-monitor.js";
import type { CreatorE2ELifecycle } from "../types.js";
import type { WorkQueue } from "../work-queue/work-queue.js";
import type { WorkflowRunner } from "../workflow-runner/workflow-runner.js";

export interface CreatorE2EHealthMonitor {
  registerProbes(): void;
}

/**
 * Registers creator-e2e health probes with the kernel Health Monitor.
 */
export function createCreatorE2EHealthMonitor(deps: {
  kernelHealth: HealthMonitor;
  lifecycle: () => CreatorE2ELifecycle;
  runner: WorkflowRunner;
  workQueue: WorkQueue;
}): CreatorE2EHealthMonitor {
  const { kernelHealth, lifecycle, runner, workQueue } = deps;

  return {
    registerProbes() {
      const probes: Array<[string, () => boolean]> = [
        [
          "creator-e2e-workflow",
          () => {
            const lc = lifecycle();
            return lc === "booted" || lc === "created";
          },
        ],
        [
          "creator-e2e-runner",
          () => typeof runner.runAll === "function",
        ],
        [
          "creator-e2e-work-queue",
          () => typeof workQueue.create === "function",
        ],
      ];

      for (const [id, ok] of probes) {
        if (!kernelHealth.listComponents().includes(id)) {
          kernelHealth.register(id, () => {
            const healthy = ok();
            return {
              componentId: id,
              status: healthy ? "healthy" : "unhealthy",
              message: healthy ? "ok" : "check failed",
              checkedAt: new Date(),
              details: { lifecycle: lifecycle() },
            };
          });
        }
      }
    },
  };
}
