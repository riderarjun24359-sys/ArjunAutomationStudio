import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProjectRecord, ProjectStatus } from "../types.js";

export interface CreateProjectInput {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly ownerId?: string;
  readonly metadata?: Readonly<Record<string, string>>;
}

export interface UpdateProjectInput {
  readonly name?: string;
  readonly description?: string;
  readonly ownerId?: string;
  readonly metadata?: Readonly<Record<string, string>>;
  readonly status?: ProjectStatus;
}

export interface ProjectRegistry {
  create(input: CreateProjectInput): ProjectRecord;
  get(id: string): ProjectRecord | undefined;
  list(filter?: { status?: ProjectStatus; ownerId?: string }): readonly ProjectRecord[];
  update(id: string, patch: UpdateProjectInput): ProjectRecord;
  has(id: string): boolean;
  size(): number;
  clear(): void;
}

/**
 * Project Registry — create/list/get/update project records (identity/ownership conceptual).
 */
export function createProjectRegistry(deps: {
  events: EventBus;
}): ProjectRegistry {
  const { events } = deps;
  const projects = new Map<string, ProjectRecord>();

  return {
    create(input) {
      if (projects.has(input.id)) {
        throw new Error(`Project already exists: ${input.id}`);
      }
      const now = new Date();
      const record: ProjectRecord = {
        id: input.id,
        name: input.name,
        status: "active",
        createdAt: now,
        updatedAt: now,
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.ownerId !== undefined ? { ownerId: input.ownerId } : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      };
      projects.set(record.id, Object.freeze(record));
      events.publish("project.created", { projectId: record.id });
      return record;
    },

    get(id) {
      return projects.get(id);
    },

    list(filter) {
      let items = [...projects.values()];
      if (filter?.status) {
        items = items.filter((p) => p.status === filter.status);
      }
      if (filter?.ownerId) {
        items = items.filter((p) => p.ownerId === filter.ownerId);
      }
      return Object.freeze(items);
    },

    update(id, patch) {
      const existing = projects.get(id);
      if (!existing) {
        throw new Error(`Project not found: ${id}`);
      }
      const next: ProjectRecord = Object.freeze({
        ...existing,
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.description !== undefined
          ? { description: patch.description }
          : {}),
        ...(patch.ownerId !== undefined ? { ownerId: patch.ownerId } : {}),
        ...(patch.metadata !== undefined ? { metadata: patch.metadata } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        updatedAt: new Date(),
      });
      projects.set(id, next);
      events.publish("project.updated", { projectId: id });
      return next;
    },

    has(id) {
      return projects.has(id);
    },

    size() {
      return projects.size;
    },

    clear() {
      projects.clear();
    },
  };
}
