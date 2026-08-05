import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { ProjectRegistry } from "../project-registry/project-registry.js";
import type { ArchiveRecord, ArchiveTargetKind } from "../types.js";

export interface ArchiveInput {
  readonly targetKind: ArchiveTargetKind;
  readonly targetId: string;
  readonly archivedBy?: string;
  readonly reason?: string;
}

export interface ArchiveSystem {
  archive(input: ArchiveInput): ArchiveRecord;
  restore(targetKind: ArchiveTargetKind, targetId: string): ArchiveRecord;
  list(filter?: {
    targetKind?: ArchiveTargetKind;
    activeOnly?: boolean;
  }): readonly ArchiveRecord[];
  isArchived(targetKind: ArchiveTargetKind, targetId: string): boolean;
  getActive(
    targetKind: ArchiveTargetKind,
    targetId: string,
  ): ArchiveRecord | undefined;
  clear(): void;
}

/**
 * Archive System — archive/restore projects or assets (status flags + records).
 */
export function createArchiveSystem(deps: {
  projects: ProjectRegistry;
  assets: AssetRegistry;
  events: EventBus;
}): ArchiveSystem {
  const { projects, assets, events } = deps;
  const records: ArchiveRecord[] = [];
  let seq = 0;

  function activeKey(kind: ArchiveTargetKind, id: string): string {
    return `${kind}:${id}`;
  }

  const active = new Map<string, ArchiveRecord>();

  return {
    archive(input) {
      const k = activeKey(input.targetKind, input.targetId);
      if (active.has(k)) {
        throw new Error(
          `${input.targetKind} already archived: ${input.targetId}`,
        );
      }

      if (input.targetKind === "project") {
        if (!projects.has(input.targetId)) {
          throw new Error(`Project not found: ${input.targetId}`);
        }
        projects.update(input.targetId, { status: "archived" });
      } else {
        if (!assets.has(input.targetId)) {
          throw new Error(`Asset not found: ${input.targetId}`);
        }
        assets.update(input.targetId, { status: "archived" });
      }

      const record: ArchiveRecord = Object.freeze({
        id: `arc_${++seq}`,
        targetKind: input.targetKind,
        targetId: input.targetId,
        archivedAt: new Date(),
        ...(input.archivedBy !== undefined
          ? { archivedBy: input.archivedBy }
          : {}),
        ...(input.reason !== undefined ? { reason: input.reason } : {}),
      });
      records.push(record);
      active.set(k, record);

      if (input.targetKind === "project") {
        events.publish("project.archived", { projectId: input.targetId });
      } else {
        events.publish("asset.archived", { assetId: input.targetId });
      }
      return record;
    },

    restore(targetKind, targetId) {
      const k = activeKey(targetKind, targetId);
      const existing = active.get(k);
      if (!existing) {
        throw new Error(`${targetKind} is not archived: ${targetId}`);
      }

      if (targetKind === "project") {
        projects.update(targetId, { status: "active" });
      } else {
        assets.update(targetId, { status: "active" });
      }

      const restored: ArchiveRecord = Object.freeze({
        ...existing,
        restoredAt: new Date(),
      });
      const idx = records.findIndex((r) => r.id === existing.id);
      if (idx >= 0) {
        records[idx] = restored;
      }
      active.delete(k);

      if (targetKind === "project") {
        events.publish("project.restored", { projectId: targetId });
      } else {
        events.publish("asset.restored", { assetId: targetId });
      }
      return restored;
    },

    list(filter) {
      let items = [...records];
      if (filter?.targetKind) {
        items = items.filter((r) => r.targetKind === filter.targetKind);
      }
      if (filter?.activeOnly) {
        items = items.filter((r) => r.restoredAt === undefined);
      }
      return Object.freeze(items);
    },

    isArchived(targetKind, targetId) {
      return active.has(activeKey(targetKind, targetId));
    },

    getActive(targetKind, targetId) {
      return active.get(activeKey(targetKind, targetId));
    },

    clear() {
      records.length = 0;
      active.clear();
    },
  };
}
