import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { ArchiveRecord } from "../../project-asset-foundation/types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface ArchiveManager {
  archiveProject(actorId: string, reason?: string): ArchiveRecord;
  archiveAsset(assetId: string, actorId: string, reason?: string): ArchiveRecord;
  list(): readonly ArchiveRecord[];
  restore(targetKind: "project" | "asset", targetId: string): ArchiveRecord;
}

export function createArchiveManager(deps: {
  foundation: ProjectAssetFoundation;
  context: SharedProjectContext;
}): ArchiveManager {
  return {
    archiveProject(actorId, reason) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      return deps.foundation.archive.archive({
        targetKind: "project",
        targetId: ctx.projectId,
        archivedBy: actorId,
        ...(reason !== undefined ? { reason } : {}),
      });
    },

    archiveAsset(assetId, actorId, reason) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const asset = deps.foundation.assets.get(assetId);
      if (!asset || asset.projectId !== ctx.projectId) {
        throw new Error(`Asset not in project: ${assetId}`);
      }
      return deps.foundation.archive.archive({
        targetKind: "asset",
        targetId: assetId,
        archivedBy: actorId,
        ...(reason !== undefined ? { reason } : {}),
      });
    },

    list() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      return Object.freeze(
        deps.foundation.archive.list({ activeOnly: true }).filter(
          (a) =>
            (a.targetKind === "project" && a.targetId === ctx.projectId) ||
            (a.targetKind === "asset" &&
              deps.foundation.assets.get(a.targetId)?.projectId ===
                ctx.projectId),
        ),
      );
    },

    restore(targetKind, targetId) {
      return deps.foundation.archive.restore(targetKind, targetId);
    },
  };
}
