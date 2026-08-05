import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { FolderManager } from "../folder-manager/folder-manager.js";
import type { ProjectRegistry } from "../project-registry/project-registry.js";
import type { AssetKind, AssetRecord, AssetStatus } from "../types.js";

export interface RegisterAssetInput {
  readonly id: string;
  readonly projectId: string;
  readonly name: string;
  readonly kind?: AssetKind;
  readonly folderId?: string;
}

export interface UpdateAssetInput {
  readonly name?: string;
  readonly kind?: AssetKind;
  readonly folderId?: string | null;
  readonly status?: AssetStatus;
}

export interface AssetRegistry {
  register(input: RegisterAssetInput): AssetRecord;
  get(id: string): AssetRecord | undefined;
  list(filter?: {
    projectId?: string;
    folderId?: string;
    kind?: AssetKind;
    status?: AssetStatus;
  }): readonly AssetRecord[];
  update(id: string, patch: UpdateAssetInput): AssetRecord;
  has(id: string): boolean;
  size(): number;
  clear(): void;
}

/**
 * Asset Registry — register assets with IDs, project/folder placement, kind placeholders.
 */
export function createAssetRegistry(deps: {
  projects: ProjectRegistry;
  folders: FolderManager;
  events: EventBus;
}): AssetRegistry {
  const { projects, folders, events } = deps;
  const assets = new Map<string, AssetRecord>();

  function assertPlacement(projectId: string, folderId?: string): void {
    if (!projects.has(projectId)) {
      throw new Error(`Project not found: ${projectId}`);
    }
    if (folderId !== undefined) {
      const folder = folders.get(folderId);
      if (!folder) {
        throw new Error(`Folder not found: ${folderId}`);
      }
      if (folder.projectId !== projectId) {
        throw new Error("Folder belongs to a different project");
      }
    }
  }

  return {
    register(input) {
      if (assets.has(input.id)) {
        throw new Error(`Asset already registered: ${input.id}`);
      }
      assertPlacement(input.projectId, input.folderId);
      const now = new Date();
      const record: AssetRecord = Object.freeze({
        id: input.id,
        projectId: input.projectId,
        name: input.name,
        kind: input.kind ?? "generic",
        status: "active",
        createdAt: now,
        updatedAt: now,
        ...(input.folderId !== undefined ? { folderId: input.folderId } : {}),
      });
      assets.set(record.id, record);
      events.publish("asset.registered", {
        assetId: record.id,
        projectId: record.projectId,
      });
      return record;
    },

    get(id) {
      return assets.get(id);
    },

    list(filter) {
      let items = [...assets.values()];
      if (filter?.projectId) {
        items = items.filter((a) => a.projectId === filter.projectId);
      }
      if (filter?.folderId !== undefined) {
        items = items.filter((a) => a.folderId === filter.folderId);
      }
      if (filter?.kind) {
        items = items.filter((a) => a.kind === filter.kind);
      }
      if (filter?.status) {
        items = items.filter((a) => a.status === filter.status);
      }
      return Object.freeze(items);
    },

    update(id, patch) {
      const existing = assets.get(id);
      if (!existing) {
        throw new Error(`Asset not found: ${id}`);
      }
      const nextFolderId =
        patch.folderId === null
          ? undefined
          : (patch.folderId ?? existing.folderId);
      if (patch.folderId !== undefined) {
        assertPlacement(
          existing.projectId,
          patch.folderId === null ? undefined : patch.folderId,
        );
      }
      const next: AssetRecord = Object.freeze({
        id: existing.id,
        projectId: existing.projectId,
        name: patch.name ?? existing.name,
        kind: patch.kind ?? existing.kind,
        status: patch.status ?? existing.status,
        createdAt: existing.createdAt,
        updatedAt: new Date(),
        ...(nextFolderId !== undefined ? { folderId: nextFolderId } : {}),
      });
      assets.set(id, next);
      events.publish("asset.updated", { assetId: id });
      return next;
    },

    has(id) {
      return assets.has(id);
    },

    size() {
      return assets.size;
    },

    clear() {
      assets.clear();
    },
  };
}
