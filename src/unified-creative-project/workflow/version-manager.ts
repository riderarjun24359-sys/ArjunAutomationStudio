import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { AssetVersionRecord } from "../../project-asset-foundation/types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface VersionManager {
  record(input: {
    assetId: string;
    label: string;
    createdBy: string;
    notes?: string;
  }): AssetVersionRecord;
  list(assetId: string): readonly AssetVersionRecord[];
  latest(assetId: string): AssetVersionRecord | undefined;
  projectVersions(): readonly AssetVersionRecord[];
}

export function createVersionManager(deps: {
  foundation: ProjectAssetFoundation;
  context: SharedProjectContext;
}): VersionManager {
  return {
    record(input) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const asset = deps.foundation.assets.get(input.assetId);
      if (!asset || asset.projectId !== ctx.projectId) {
        throw new Error(`Asset not in project: ${input.assetId}`);
      }
      return deps.foundation.versions.record({
        assetId: input.assetId,
        label: input.label,
        createdBy: input.createdBy,
        ...(input.notes !== undefined ? { note: input.notes } : {}),
      });
    },

    list(assetId) {
      return deps.foundation.versions.list(assetId);
    },

    latest(assetId) {
      return deps.foundation.versions.latest(assetId);
    },

    projectVersions() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      const assets = deps.foundation.assets.list({ projectId: ctx.projectId });
      const all: AssetVersionRecord[] = [];
      for (const a of assets) {
        all.push(...deps.foundation.versions.list(a.id));
      }
      return Object.freeze(all);
    },
  };
}
