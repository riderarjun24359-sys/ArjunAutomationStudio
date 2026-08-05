import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";

export interface DesignAssetEntry {
  readonly id: string;
  readonly name: string;
  readonly kind: "image" | "svg" | "font" | "other";
  readonly projectId: string;
  readonly tags: readonly string[];
}

export interface AssetLibrary {
  register(entry: DesignAssetEntry): DesignAssetEntry;
  list(projectId?: string): readonly DesignAssetEntry[];
  get(id: string): DesignAssetEntry | undefined;
  search(query: string): readonly DesignAssetEntry[];
  linkProjectAsset(input: {
    id: string;
    projectId: string;
    name: string;
    kind?: DesignAssetEntry["kind"];
  }): DesignAssetEntry;
}

export function createAssetLibrary(deps: {
  events: EventBus;
  assets: AssetRegistry;
  sessionId: () => string;
}): AssetLibrary {
  const { events, assets, sessionId } = deps;
  const entries = new Map<string, DesignAssetEntry>();

  return {
    register(entry) {
      const frozen = Object.freeze({
        ...entry,
        tags: Object.freeze([...entry.tags]),
      });
      entries.set(frozen.id, frozen);
      if (!assets.has(frozen.id)) {
        assets.register({
          id: frozen.id,
          projectId: frozen.projectId,
          name: frozen.name,
          kind: frozen.kind === "font" ? "document" : "image",
        });
      }
      events.publish("design-editing.asset.registered", {
        sessionId: sessionId(),
        assetId: frozen.id,
      });
      return frozen;
    },

    list(projectId) {
      const all = [...entries.values()];
      return Object.freeze(
        projectId ? all.filter((e) => e.projectId === projectId) : all,
      );
    },

    get(id) {
      return entries.get(id);
    },

    search(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        return this.list();
      }
      return Object.freeze(
        [...entries.values()].filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.tags.some((t) => t.toLowerCase().includes(q)),
        ),
      );
    },

    linkProjectAsset(input) {
      return this.register({
        id: input.id,
        projectId: input.projectId,
        name: input.name,
        kind: input.kind ?? "image",
        tags: [],
      });
    },
  };
}
