import type { DeliverableService } from "../project-core/deliverables.js";
import type { DeliverableStatus, ProjectDeliverable } from "../types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface DeliverableManager {
  create(input: {
    title: string;
    workspaceKind?: ProjectDeliverable["workspaceKind"];
    assetIds?: readonly string[];
    dueAt?: Date;
  }): ProjectDeliverable;
  advance(id: string, status: DeliverableStatus): ProjectDeliverable;
  attachAssets(id: string, assetIds: readonly string[]): ProjectDeliverable;
  list(): readonly ProjectDeliverable[];
  readyForDelivery(): readonly ProjectDeliverable[];
}

export function createDeliverableManager(deps: {
  deliverables: DeliverableService;
  context: SharedProjectContext;
}): DeliverableManager {
  function projectId(): string {
    const ctx = deps.context.get();
    if (!ctx) throw new Error("No project context");
    return ctx.projectId;
  }

  return {
    create(input) {
      return deps.deliverables.create({
        projectId: projectId(),
        title: input.title,
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
        ...(input.assetIds !== undefined ? { assetIds: input.assetIds } : {}),
        ...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {}),
      });
    },

    advance(id, status) {
      return deps.deliverables.updateStatus(id, status);
    },

    attachAssets(id, assetIds) {
      return deps.deliverables.attachAssets(id, assetIds);
    },

    list() {
      return deps.deliverables.list(projectId());
    },

    readyForDelivery() {
      return Object.freeze(
        this.list().filter(
          (d) => d.status === "approved" || d.status === "delivered",
        ),
      );
    },
  };
}
