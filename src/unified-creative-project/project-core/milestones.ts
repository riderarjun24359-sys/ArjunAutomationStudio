import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  MilestoneStatus,
  ProjectMilestone,
  CreativeWorkspaceKind,
} from "../types.js";

export interface CreateMilestoneInput {
  readonly id?: string;
  readonly projectId: string;
  readonly title: string;
  readonly dueAt?: Date;
  readonly workspaceKinds?: readonly CreativeWorkspaceKind[];
}

export interface MilestoneService {
  create(input: CreateMilestoneInput): ProjectMilestone;
  updateStatus(id: string, status: MilestoneStatus): ProjectMilestone;
  get(id: string): ProjectMilestone | undefined;
  list(projectId: string): readonly ProjectMilestone[];
  clear(): void;
}

let seq = 0;

export function createMilestoneService(deps: {
  events: EventBus;
}): MilestoneService {
  const items = new Map<string, ProjectMilestone>();

  return {
    create(input) {
      if (!input.title.trim()) {
        throw new Error("Milestone title must not be empty");
      }
      seq += 1;
      const id = input.id ?? `ms-${seq}`;
      if (items.has(id)) {
        throw new Error(`Milestone already exists: ${id}`);
      }
      const now = new Date();
      const record: ProjectMilestone = {
        id,
        projectId: input.projectId,
        title: input.title.trim(),
        status: "planned",
        workspaceKinds: Object.freeze([...(input.workspaceKinds ?? [])]),
        createdAt: now,
        updatedAt: now,
        ...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.milestone.created", {
        projectId: record.projectId,
        milestoneId: id,
      });
      return record;
    },

    updateStatus(id, status) {
      const existing = items.get(id);
      if (!existing) {
        throw new Error(`Unknown milestone: ${id}`);
      }
      const next: ProjectMilestone = Object.freeze({
        ...existing,
        status,
        updatedAt: new Date(),
      });
      items.set(id, next);
      deps.events.publish("unified.milestone.status", {
        milestoneId: id,
        status,
      });
      return next;
    },

    get(id) {
      return items.get(id);
    },

    list(projectId) {
      return Object.freeze(
        [...items.values()].filter((m) => m.projectId === projectId),
      );
    },

    clear() {
      items.clear();
    },
  };
}
