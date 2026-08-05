import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CreativeWorkspaceKind } from "../types.js";

export interface SharedAssetReference {
  readonly id: string;
  readonly projectId: string;
  readonly assetId: string;
  readonly alias: string;
  readonly workspaceKinds: readonly CreativeWorkspaceKind[];
  readonly createdAt: Date;
}

export interface SharedReferenceService {
  publish(input: {
    id?: string;
    projectId: string;
    assetId: string;
    alias: string;
    workspaceKinds?: readonly CreativeWorkspaceKind[];
  }): SharedAssetReference;
  resolve(projectId: string, alias: string): SharedAssetReference | undefined;
  list(projectId: string): readonly SharedAssetReference[];
  clear(): void;
}

let seq = 0;

export function createSharedReferenceService(deps: {
  events: EventBus;
}): SharedReferenceService {
  const items = new Map<string, SharedAssetReference>();

  return {
    publish(input) {
      seq += 1;
      const id = input.id ?? `sref-${seq}`;
      const record: SharedAssetReference = {
        id,
        projectId: input.projectId,
        assetId: input.assetId,
        alias: input.alias.trim(),
        workspaceKinds: Object.freeze([
          ...(input.workspaceKinds ?? ["video", "audio", "design"]),
        ]),
        createdAt: new Date(),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.shared-ref.published", {
        projectId: record.projectId,
        refId: id,
        assetId: record.assetId,
      });
      return record;
    },

    resolve(projectId, alias) {
      return [...items.values()].find(
        (r) => r.projectId === projectId && r.alias === alias,
      );
    },

    list(projectId) {
      return Object.freeze(
        [...items.values()].filter((r) => r.projectId === projectId),
      );
    },

    clear() {
      items.clear();
    },
  };
}
