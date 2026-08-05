import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { VersionHistory } from "../../project-asset-foundation/version-history/version-history.js";
import type { AssetVersionRecord } from "../../project-asset-foundation/types.js";

export interface DesignVersionHistoryBridge {
  recordSessionVersion(input: {
    projectId: string;
    documentId: string;
    label: string;
    note?: string;
  }): AssetVersionRecord;
  listSessionVersions(
    projectId: string,
    documentId: string,
  ): readonly AssetVersionRecord[];
  sessionAssetId(documentId: string): string;
}

/** Version history for design documents — reuses project-asset VersionHistory. */
export function createDesignVersionHistoryBridge(deps: {
  events: EventBus;
  assets: AssetRegistry;
  versions: VersionHistory;
}): DesignVersionHistoryBridge {
  const { events, assets, versions } = deps;

  function sessionAssetId(documentId: string): string {
    return `design-session-${documentId}`;
  }

  function ensureAsset(projectId: string, documentId: string): string {
    const id = sessionAssetId(documentId);
    if (!assets.has(id)) {
      assets.register({
        id,
        projectId,
        name: `Design Session ${documentId}`,
        kind: "project-file",
      });
    }
    return id;
  }

  return {
    sessionAssetId,

    recordSessionVersion(input) {
      const assetId = ensureAsset(input.projectId, input.documentId);
      const ver = versions.record({
        assetId,
        label: input.label,
        ...(input.note !== undefined ? { note: input.note } : {}),
        createdBy: "design-editing.version-history",
      });
      events.publish("design-editing.version.recorded", {
        projectId: input.projectId,
        documentId: input.documentId,
        versionId: ver.id,
        assetId,
      });
      return ver;
    },

    listSessionVersions(projectId, documentId) {
      const assetId = sessionAssetId(documentId);
      if (!assets.has(assetId)) {
        return Object.freeze([]);
      }
      void projectId;
      return versions.list(assetId);
    },
  };
}
