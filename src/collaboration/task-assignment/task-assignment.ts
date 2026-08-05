import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TargetRef, TaskStatus } from "../types.js";

export interface TaskRecord {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly workspaceId: string;
  readonly createdBy: string;
  readonly assigneeId?: string;
  readonly status: TaskStatus;
  readonly target?: TargetRef;
  readonly sessionId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly completedAt?: Date;
}

export interface CreateTaskInput {
  readonly id?: string;
  readonly title: string;
  readonly description?: string;
  readonly workspaceId: string;
  readonly createdBy: string;
  readonly assigneeId?: string;
  readonly target?: TargetRef;
  readonly sessionId?: string;
}

export interface TaskAssignment {
  create(input: CreateTaskInput): TaskRecord;
  assign(id: string, assigneeId: string, assignedBy: string): TaskRecord;
  complete(id: string, completedBy: string): TaskRecord;
  cancel(id: string): TaskRecord;
  get(id: string): TaskRecord | undefined;
  list(filter?: {
    workspaceId?: string;
    assigneeId?: string;
    status?: TaskStatus;
  }): readonly TaskRecord[];
  size(): number;
  clear(): void;
}

export interface TaskAssignmentDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Task Assignment — create/assign/complete collaboration tasks.
 */
export function createTaskAssignment(
  deps: TaskAssignmentDeps,
): TaskAssignment {
  const { events } = deps;
  const tasks = new Map<string, TaskRecord>();

  function require(id: string): TaskRecord {
    const t = tasks.get(id);
    if (!t) {
      throw new Error(`Unknown task: ${id}`);
    }
    return t;
  }

  return {
    create(input) {
      if (!input.title.trim()) {
        throw new Error("Task title must not be empty");
      }
      seq += 1;
      const id = input.id ?? `task-${seq}`;
      if (tasks.has(id)) {
        throw new Error(`Task already exists: ${id}`);
      }
      const now = new Date();
      const status: TaskStatus =
        input.assigneeId !== undefined ? "assigned" : "open";
      const record: TaskRecord = {
        id,
        title: input.title,
        workspaceId: input.workspaceId,
        createdBy: input.createdBy,
        status,
        createdAt: now,
        updatedAt: now,
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.assigneeId !== undefined
          ? { assigneeId: input.assigneeId }
          : {}),
        ...(input.target !== undefined
          ? { target: Object.freeze({ ...input.target }) }
          : {}),
        ...(input.sessionId !== undefined
          ? { sessionId: input.sessionId }
          : {}),
      };
      tasks.set(id, Object.freeze(record));
      events.publish("collaboration.task.created", {
        taskId: id,
        workspaceId: input.workspaceId,
        createdBy: input.createdBy,
        ...(input.assigneeId !== undefined
          ? { assigneeId: input.assigneeId }
          : {}),
      });
      return record;
    },

    assign(id, assigneeId, assignedBy) {
      const existing = require(id);
      if (existing.status === "completed" || existing.status === "cancelled") {
        throw new Error(`Cannot assign ${existing.status} task: ${id}`);
      }
      const next: TaskRecord = {
        ...existing,
        assigneeId,
        status: "assigned",
        updatedAt: new Date(),
      };
      tasks.set(id, Object.freeze(next));
      events.publish("collaboration.task.assigned", {
        taskId: id,
        assigneeId,
        assignedBy,
      });
      return next;
    },

    complete(id, completedBy) {
      const existing = require(id);
      if (existing.status === "completed") {
        throw new Error(`Task already completed: ${id}`);
      }
      if (existing.status === "cancelled") {
        throw new Error(`Cannot complete cancelled task: ${id}`);
      }
      const now = new Date();
      const next: TaskRecord = {
        ...existing,
        status: "completed",
        updatedAt: now,
        completedAt: now,
      };
      tasks.set(id, Object.freeze(next));
      events.publish("collaboration.task.completed", {
        taskId: id,
        completedBy,
      });
      return next;
    },

    cancel(id) {
      const existing = require(id);
      if (existing.status === "completed") {
        throw new Error(`Cannot cancel completed task: ${id}`);
      }
      const next: TaskRecord = {
        ...existing,
        status: "cancelled",
        updatedAt: new Date(),
      };
      tasks.set(id, Object.freeze(next));
      return next;
    },

    get(id) {
      return tasks.get(id);
    },

    list(filter) {
      let result = [...tasks.values()];
      if (filter?.workspaceId !== undefined) {
        result = result.filter((t) => t.workspaceId === filter.workspaceId);
      }
      if (filter?.assigneeId !== undefined) {
        result = result.filter((t) => t.assigneeId === filter.assigneeId);
      }
      if (filter?.status !== undefined) {
        result = result.filter((t) => t.status === filter.status);
      }
      return Object.freeze(result);
    },

    size() {
      return tasks.size;
    },

    clear() {
      tasks.clear();
    },
  };
}
