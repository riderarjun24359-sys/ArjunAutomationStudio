import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { TaskRecord } from "../../collaboration/task-assignment/task-assignment.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface GlobalTaskBoard {
  create(input: {
    title: string;
    createdBy: string;
    assigneeId?: string;
    description?: string;
  }): TaskRecord;
  assign(taskId: string, assigneeId: string, assignedBy: string): TaskRecord;
  complete(taskId: string, completedBy: string): TaskRecord;
  list(): readonly TaskRecord[];
  byStatus(): Readonly<Record<string, readonly TaskRecord[]>>;
}

export function createGlobalTaskBoard(deps: {
  collaboration: CollaborationFoundation;
  context: SharedProjectContext;
  /** Collaboration workspace id used for project-scoped tasks */
  collabWorkspaceId: () => string;
}): GlobalTaskBoard {
  return {
    create(input) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      return deps.collaboration.tasks.create({
        title: input.title,
        createdBy: input.createdBy,
        workspaceId: deps.collabWorkspaceId(),
        ...(input.assigneeId !== undefined
          ? { assigneeId: input.assigneeId }
          : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        target: { kind: "project", id: ctx.projectId },
      });
    },

    assign(taskId, assigneeId, assignedBy) {
      return deps.collaboration.tasks.assign(taskId, assigneeId, assignedBy);
    },

    complete(taskId, completedBy) {
      return deps.collaboration.tasks.complete(taskId, completedBy);
    },

    list() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      return Object.freeze(
        deps.collaboration.tasks
          .list({ workspaceId: deps.collabWorkspaceId() })
          .filter((t) => t.target?.id === ctx.projectId),
      );
    },

    byStatus() {
      const all = this.list();
      const map: Record<string, TaskRecord[]> = {};
      for (const t of all) {
        (map[t.status] ??= []).push(t);
      }
      const frozen: Record<string, readonly TaskRecord[]> = {};
      for (const [k, v] of Object.entries(map)) {
        frozen[k] = Object.freeze(v);
      }
      return Object.freeze(frozen);
    },
  };
}
