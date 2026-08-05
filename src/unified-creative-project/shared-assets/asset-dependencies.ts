import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetDependency } from "../types.js";

export interface AssetDependencyService {
  add(input: {
    id?: string;
    projectId: string;
    assetId: string;
    dependsOnAssetId: string;
    kind?: "hard" | "soft";
  }): AssetDependency;
  listFor(projectId: string, assetId: string): readonly AssetDependency[];
  dependents(projectId: string, assetId: string): readonly AssetDependency[];
  wouldCycle(
    projectId: string,
    assetId: string,
    dependsOnAssetId: string,
  ): boolean;
  clear(): void;
}

let seq = 0;

export function createAssetDependencyService(deps: {
  events: EventBus;
}): AssetDependencyService {
  const items = new Map<string, AssetDependency>();

  function edges(projectId: string): Map<string, string[]> {
    const map = new Map<string, string[]>();
    for (const d of items.values()) {
      if (d.projectId !== projectId) continue;
      const list = map.get(d.assetId) ?? [];
      list.push(d.dependsOnAssetId);
      map.set(d.assetId, list);
    }
    return map;
  }

  return {
    wouldCycle(projectId, assetId, dependsOnAssetId) {
      if (assetId === dependsOnAssetId) return true;
      const graph = edges(projectId);
      const stack = [dependsOnAssetId];
      const seen = new Set<string>();
      while (stack.length > 0) {
        const cur = stack.pop()!;
        if (cur === assetId) return true;
        if (seen.has(cur)) continue;
        seen.add(cur);
        for (const next of graph.get(cur) ?? []) stack.push(next);
      }
      return false;
    },

    add(input) {
      if (input.assetId === input.dependsOnAssetId) {
        throw new Error("Asset cannot depend on itself");
      }
      if (
        this.wouldCycle(
          input.projectId,
          input.assetId,
          input.dependsOnAssetId,
        )
      ) {
        throw new Error("Dependency would create a cycle");
      }
      seq += 1;
      const id = input.id ?? `dep-${seq}`;
      const record: AssetDependency = {
        id,
        projectId: input.projectId,
        assetId: input.assetId,
        dependsOnAssetId: input.dependsOnAssetId,
        kind: input.kind ?? "hard",
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.asset.dependency", {
        projectId: record.projectId,
        dependencyId: id,
      });
      return record;
    },

    listFor(projectId, assetId) {
      return Object.freeze(
        [...items.values()].filter(
          (d) => d.projectId === projectId && d.assetId === assetId,
        ),
      );
    },

    dependents(projectId, assetId) {
      return Object.freeze(
        [...items.values()].filter(
          (d) =>
            d.projectId === projectId && d.dependsOnAssetId === assetId,
        ),
      );
    },

    clear() {
      items.clear();
    },
  };
}
