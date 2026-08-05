import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  DeliverableStatus,
  ProjectDeliverable,
  CreativeWorkspaceKind,
} from "../types.js";

export interface CreateDeliverableInput {
  readonly id?: string;
  readonly projectId: string;
  readonly title: string;
  readonly workspaceKind?: CreativeWorkspaceKind;
  readonly assetIds?: readonly string[];
  readonly dueAt?: Date;
}

export interface DeliverableService {
  create(input: CreateDeliverableInput): ProjectDeliverable;
  updateStatus(id: string, status: DeliverableStatus): ProjectDeliverable;
  attachAssets(id: string, assetIds: readonly string[]): ProjectDeliverable;
  get(id: string): ProjectDeliverable | undefined;
  list(projectId: string): readonly ProjectDeliverable[];
  clear(): void;
}

let seq = 0;

export function createDeliverableService(deps: {
  events: EventBus;
}): DeliverableService {
  const items = new Map<string, ProjectDeliverable>();

  return {
    create(input) {
      if (!input.title.trim()) {
        throw new Error("Deliverable title must not be empty");
      }
      seq += 1;
      const id = input.id ?? `del-${seq}`;
      if (items.has(id)) {
        throw new Error(`Deliverable already exists: ${id}`);
      }
      const now = new Date();
      const record: ProjectDeliverable = {
        id,
        projectId: input.projectId,
        title: input.title.trim(),
        status: "draft",
        assetIds: Object.freeze([...(input.assetIds ?? [])]),
        createdAt: now,
        updatedAt: now,
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
        ...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.deliverable.created", {
        projectId: record.projectId,
        deliverableId: id,
      });
      return record;
    },

    updateStatus(id, status) {
      const existing = items.get(id);
      if (!existing) {
        throw new Error(`Unknown deliverable: ${id}`);
      }
      const next: ProjectDeliverable = Object.freeze({
        ...existing,
        status,
        updatedAt: new Date(),
      });
      items.set(id, next);
      deps.events.publish("unified.deliverable.status", {
        deliverableId: id,
        status,
      });
      return next;
    },

    attachAssets(id, assetIds) {
      const existing = items.get(id);
      if (!existing) {
        throw new Error(`Unknown deliverable: ${id}`);
      }
      const merged = Object.freeze([
        ...new Set([...existing.assetIds, ...assetIds]),
      ]);
      const next: ProjectDeliverable = Object.freeze({
        ...existing,
        assetIds: merged,
        updatedAt: new Date(),
      });
      items.set(id, next);
      return next;
    },

    get(id) {
      return items.get(id);
    },

    list(projectId) {
      return Object.freeze(
        [...items.values()].filter((d) => d.projectId === projectId),
      );
    },

    clear() {
      items.clear();
    },
  };
}
