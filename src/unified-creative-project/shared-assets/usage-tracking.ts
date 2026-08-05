import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetUsageRecord, CreativeWorkspaceKind } from "../types.js";

export interface AssetUsageTracking {
  track(input: {
    assetId: string;
    projectId: string;
    workspaceKind: CreativeWorkspaceKind;
    sessionId: string;
    context: string;
  }): AssetUsageRecord;
  listForAsset(
    projectId: string,
    assetId: string,
  ): readonly AssetUsageRecord[];
  listForProject(projectId: string): readonly AssetUsageRecord[];
  topAssets(
    projectId: string,
    limit?: number,
  ): readonly { assetId: string; uses: number }[];
  clear(): void;
}

export function createAssetUsageTracking(deps: {
  events: EventBus;
}): AssetUsageTracking {
  const records: AssetUsageRecord[] = [];

  return {
    track(input) {
      const record: AssetUsageRecord = {
        assetId: input.assetId,
        projectId: input.projectId,
        workspaceKind: input.workspaceKind,
        sessionId: input.sessionId,
        usedAt: new Date(),
        context: input.context,
      };
      records.push(Object.freeze(record));
      deps.events.publish("unified.asset.used", {
        projectId: record.projectId,
        assetId: record.assetId,
        workspaceKind: record.workspaceKind,
      });
      return record;
    },

    listForAsset(projectId, assetId) {
      return Object.freeze(
        records.filter(
          (r) => r.projectId === projectId && r.assetId === assetId,
        ),
      );
    },

    listForProject(projectId) {
      return Object.freeze(records.filter((r) => r.projectId === projectId));
    },

    topAssets(projectId, limit = 10) {
      const counts = new Map<string, number>();
      for (const r of records) {
        if (r.projectId !== projectId) continue;
        counts.set(r.assetId, (counts.get(r.assetId) ?? 0) + 1);
      }
      return Object.freeze(
        [...counts.entries()]
          .map(([assetId, uses]) => ({ assetId, uses }))
          .sort((a, b) => b.uses - a.uses)
          .slice(0, limit),
      );
    },

    clear() {
      records.length = 0;
    },
  };
}
