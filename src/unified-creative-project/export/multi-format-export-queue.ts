import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { UnifiedExportJob } from "../types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface MultiFormatExportQueue {
  enqueue(input: {
    id?: string;
    formats: readonly string[];
    packageId?: string;
    assetIds?: readonly string[];
  }): UnifiedExportJob;
  processNext(): UnifiedExportJob | undefined;
  list(): readonly UnifiedExportJob[];
  clear(): void;
}

let seq = 0;

export function createMultiFormatExportQueue(deps: {
  events: EventBus;
  foundation: ProjectAssetFoundation;
  context: SharedProjectContext;
}): MultiFormatExportQueue {
  const jobs = new Map<string, UnifiedExportJob>();

  return {
    enqueue(input) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      if (input.formats.length === 0) {
        throw new Error("At least one export format required");
      }
      seq += 1;
      const id = input.id ?? `uxq-${seq}`;
      const now = new Date();
      const job: UnifiedExportJob = {
        id,
        projectId: ctx.projectId,
        formats: Object.freeze([...input.formats]),
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.packageId !== undefined
          ? { packageId: input.packageId }
          : {}),
      };
      jobs.set(id, Object.freeze(job));

      // Also enqueue underlying foundation export jobs per format (logical)
      for (const format of input.formats) {
        deps.foundation.exportQueue.enqueue({
          projectId: ctx.projectId,
          targetRef: `unified:${id}:${format}:${input.packageId ?? ""}`,
          ...(input.assetIds?.[0] !== undefined
            ? { assetId: input.assetIds[0] }
            : {}),
        });
      }

      deps.events.publish("unified.export.queued", {
        projectId: ctx.projectId,
        jobId: id,
      });
      return job;
    },

    processNext() {
      const next = [...jobs.values()].find((j) => j.status === "queued");
      if (!next) return undefined;
      const running: UnifiedExportJob = Object.freeze({
        ...next,
        status: "running",
        updatedAt: new Date(),
      });
      jobs.set(next.id, running);
      const completed: UnifiedExportJob = Object.freeze({
        ...running,
        status: "completed",
        updatedAt: new Date(),
      });
      jobs.set(next.id, completed);
      deps.events.publish("unified.export.completed", {
        projectId: completed.projectId,
        jobId: completed.id,
      });
      return completed;
    },

    list() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      return Object.freeze(
        [...jobs.values()].filter((j) => j.projectId === ctx.projectId),
      );
    },

    clear() {
      jobs.clear();
    },
  };
}
