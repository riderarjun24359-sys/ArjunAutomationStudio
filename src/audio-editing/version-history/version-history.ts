import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { VersionHistory } from "../../project-asset-foundation/version-history/version-history.js";
import type { AssetVersionRecord } from "../../project-asset-foundation/types.js";

export interface AudioVersionHistoryBridge {
  /** Ensure session document asset exists, then record a version. */
  recordSessionVersion(input: {
    projectId: string;
    timelineId: string;
    label: string;
    note?: string;
  }): AssetVersionRecord;
  listSessionVersions(
    projectId: string,
    timelineId: string,
  ): readonly AssetVersionRecord[];
  sessionAssetId(timelineId: string): string;
}

/**
 * Version history for audio session documents — reuses project-asset VersionHistory.
 */
export function createAudioVersionHistoryBridge(deps: {
  events: EventBus;
  assets: AssetRegistry;
  versions: VersionHistory;
}): AudioVersionHistoryBridge {
  const { events, assets, versions } = deps;

  function sessionAssetId(timelineId: string): string {
    return `audio-session-${timelineId}`;
  }

  function ensureAsset(projectId: string, timelineId: string): string {
    const id = sessionAssetId(timelineId);
    if (!assets.has(id)) {
      assets.register({
        id,
        projectId,
        name: `Audio Session ${timelineId}`,
        kind: "project-file",
      });
    }
    return id;
  }

  return {
    sessionAssetId,

    recordSessionVersion(input) {
      const assetId = ensureAsset(input.projectId, input.timelineId);
      const ver = versions.record({
        assetId,
        label: input.label,
        ...(input.note !== undefined ? { note: input.note } : {}),
        createdBy: "audio-editing.version-history",
      });
      events.publish("audio-editing.version.recorded", {
        projectId: input.projectId,
        timelineId: input.timelineId,
        versionId: ver.id,
        assetId,
      });
      return ver;
    },

    listSessionVersions(projectId, timelineId) {
      const assetId = sessionAssetId(timelineId);
      if (!assets.has(assetId)) {
        return Object.freeze([]);
      }
      void projectId;
      return versions.list(assetId);
    },
  };
}
