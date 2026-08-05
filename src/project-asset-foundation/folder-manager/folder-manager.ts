import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProjectRegistry } from "../project-registry/project-registry.js";
import type { FolderRecord } from "../types.js";

export interface CreateFolderInput {
  readonly id: string;
  readonly projectId: string;
  readonly name: string;
  readonly parentId?: string;
}

export interface FolderManager {
  create(input: CreateFolderInput): FolderRecord;
  get(id: string): FolderRecord | undefined;
  listByProject(projectId: string): readonly FolderRecord[];
  childrenOf(projectId: string, parentId?: string): readonly FolderRecord[];
  rename(id: string, name: string): FolderRecord;
  move(id: string, newParentId: string | undefined): FolderRecord;
  has(id: string): boolean;
  clear(): void;
}

/**
 * Folder Manager — hierarchical folders within projects.
 */
export function createFolderManager(deps: {
  projects: ProjectRegistry;
  events: EventBus;
}): FolderManager {
  const { projects, events } = deps;
  const folders = new Map<string, FolderRecord>();

  function assertNoCycle(id: string, newParentId: string | undefined): void {
    if (newParentId === undefined) {
      return;
    }
    if (newParentId === id) {
      throw new Error("Folder cannot be its own parent");
    }
    let cursor: string | undefined = newParentId;
    const seen = new Set<string>([id]);
    while (cursor !== undefined) {
      if (seen.has(cursor)) {
        throw new Error("Folder move would create a cycle");
      }
      seen.add(cursor);
      cursor = folders.get(cursor)?.parentId;
    }
  }

  return {
    create(input) {
      if (!projects.has(input.projectId)) {
        throw new Error(`Project not found: ${input.projectId}`);
      }
      if (folders.has(input.id)) {
        throw new Error(`Folder already exists: ${input.id}`);
      }
      if (input.parentId !== undefined) {
        const parent = folders.get(input.parentId);
        if (!parent) {
          throw new Error(`Parent folder not found: ${input.parentId}`);
        }
        if (parent.projectId !== input.projectId) {
          throw new Error("Parent folder belongs to a different project");
        }
      }
      const now = new Date();
      const record: FolderRecord = Object.freeze({
        id: input.id,
        projectId: input.projectId,
        name: input.name,
        createdAt: now,
        updatedAt: now,
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
      });
      folders.set(record.id, record);
      events.publish("folder.created", {
        folderId: record.id,
        projectId: record.projectId,
      });
      return record;
    },

    get(id) {
      return folders.get(id);
    },

    listByProject(projectId) {
      return Object.freeze(
        [...folders.values()].filter((f) => f.projectId === projectId),
      );
    },

    childrenOf(projectId, parentId) {
      return Object.freeze(
        [...folders.values()].filter(
          (f) =>
            f.projectId === projectId &&
            (parentId === undefined
              ? f.parentId === undefined
              : f.parentId === parentId),
        ),
      );
    },

    rename(id, name) {
      const existing = folders.get(id);
      if (!existing) {
        throw new Error(`Folder not found: ${id}`);
      }
      const next = Object.freeze({
        ...existing,
        name,
        updatedAt: new Date(),
      });
      folders.set(id, next);
      events.publish("folder.updated", {
        folderId: id,
        projectId: existing.projectId,
      });
      return next;
    },

    move(id, newParentId) {
      const existing = folders.get(id);
      if (!existing) {
        throw new Error(`Folder not found: ${id}`);
      }
      if (newParentId !== undefined) {
        const parent = folders.get(newParentId);
        if (!parent) {
          throw new Error(`Parent folder not found: ${newParentId}`);
        }
        if (parent.projectId !== existing.projectId) {
          throw new Error("Cannot move folder across projects");
        }
      }
      assertNoCycle(id, newParentId);
      const next: FolderRecord = Object.freeze({
        id: existing.id,
        projectId: existing.projectId,
        name: existing.name,
        createdAt: existing.createdAt,
        updatedAt: new Date(),
        ...(newParentId !== undefined ? { parentId: newParentId } : {}),
      });
      folders.set(id, next);
      events.publish("folder.moved", {
        folderId: id,
        projectId: existing.projectId,
        ...(newParentId !== undefined ? { parentId: newParentId } : {}),
      });
      return next;
    },

    has(id) {
      return folders.has(id);
    },

    clear() {
      folders.clear();
    },
  };
}
