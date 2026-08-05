import type { MediaRegistry } from "../../media-engine/media-registry/media-registry.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { MediaBinItem } from "../types.js";

/**
 * Media Bin — project media/assets listing for editing.
 */
export interface MediaBin {
  list(projectId: string): readonly MediaBinItem[];
  get(mediaId: string): MediaBinItem | undefined;
  refresh(projectId: string): readonly MediaBinItem[];
}

export function createMediaBin(deps: {
  mediaRegistry: MediaRegistry;
  assets: AssetRegistry;
}): MediaBin {
  const { mediaRegistry, assets } = deps;
  const cache = new Map<string, readonly MediaBinItem[]>();

  function build(projectId: string): readonly MediaBinItem[] {
    const projectAssets = new Set(
      assets.list({ projectId }).map((a) => a.id),
    );
    const items: MediaBinItem[] = [];
    for (const media of mediaRegistry.list()) {
      if (!projectAssets.has(media.assetId)) {
        continue;
      }
      const asset = assets.get(media.assetId);
      items.push(
        Object.freeze({
          mediaId: media.id,
          assetId: media.assetId,
          name: asset?.name ?? media.id,
          kind: media.kind,
          uri: media.descriptor.uri,
          ...(media.descriptor.durationMs !== undefined
            ? { durationMs: media.descriptor.durationMs }
            : {}),
        }),
      );
    }
    return Object.freeze(items);
  }

  return {
    list(projectId) {
      const cached = cache.get(projectId);
      if (cached) {
        return cached;
      }
      return this.refresh(projectId);
    },

    get(mediaId) {
      const media = mediaRegistry.get(mediaId);
      if (!media) {
        return undefined;
      }
      const asset = assets.get(media.assetId);
      return Object.freeze({
        mediaId: media.id,
        assetId: media.assetId,
        name: asset?.name ?? media.id,
        kind: media.kind,
        uri: media.descriptor.uri,
        ...(media.descriptor.durationMs !== undefined
          ? { durationMs: media.descriptor.durationMs }
          : {}),
      });
    },

    refresh(projectId) {
      const items = build(projectId);
      cache.set(projectId, items);
      return items;
    },
  };
}
