import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetLink, CreativeWorkspaceKind } from "../types.js";

export interface CrossWorkspaceLinking {
  link(input: {
    id?: string;
    projectId: string;
    assetId: string;
    fromWorkspace: CreativeWorkspaceKind;
    toWorkspace: CreativeWorkspaceKind;
    role: string;
  }): AssetLink;
  list(projectId: string, assetId?: string): readonly AssetLink[];
  clear(): void;
}

let seq = 0;

export function createCrossWorkspaceLinking(deps: {
  events: EventBus;
}): CrossWorkspaceLinking {
  const items = new Map<string, AssetLink>();

  return {
    link(input) {
      if (input.fromWorkspace === input.toWorkspace) {
        throw new Error("Cross-workspace link requires distinct workspaces");
      }
      seq += 1;
      const id = input.id ?? `link-${seq}`;
      const record: AssetLink = {
        id,
        projectId: input.projectId,
        assetId: input.assetId,
        fromWorkspace: input.fromWorkspace,
        toWorkspace: input.toWorkspace,
        role: input.role.trim(),
        createdAt: new Date(),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.asset.linked", {
        projectId: record.projectId,
        linkId: id,
        assetId: record.assetId,
      });
      return record;
    },

    list(projectId, assetId) {
      return Object.freeze(
        [...items.values()].filter(
          (l) =>
            l.projectId === projectId &&
            (assetId === undefined || l.assetId === assetId),
        ),
      );
    },

    clear() {
      items.clear();
    },
  };
}
