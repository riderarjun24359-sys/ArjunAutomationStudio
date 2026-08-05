import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PortfolioItem } from "../types.js";
import type { CreatorProfileService } from "./creator-profile.js";

export interface PortfolioManager {
  add(input: {
    id?: string;
    creatorId: string;
    title: string;
    description?: string;
    projectId?: string;
    assetId?: string;
    workspaceKind?: "video" | "audio" | "design";
    tags?: readonly string[];
    published?: boolean;
  }): PortfolioItem;
  publish(id: string): PortfolioItem;
  unpublish(id: string): PortfolioItem;
  list(creatorId: string): readonly PortfolioItem[];
  listPublished(creatorId: string): readonly PortfolioItem[];
  clear(): void;
}

let seq = 0;

export function createPortfolioManager(deps: {
  events: EventBus;
  profiles: CreatorProfileService;
}): PortfolioManager {
  const items = new Map<string, PortfolioItem>();

  return {
    add(input) {
      if (!deps.profiles.get(input.creatorId)) {
        throw new Error(`Unknown creator: ${input.creatorId}`);
      }
      seq += 1;
      const id = input.id ?? `folio-${seq}`;
      const record: PortfolioItem = {
        id,
        creatorId: input.creatorId,
        title: input.title.trim(),
        tags: Object.freeze([...(input.tags ?? [])]),
        published: input.published ?? false,
        createdAt: new Date(),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
        ...(input.assetId !== undefined ? { assetId: input.assetId } : {}),
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("creator-economy.portfolio.added", {
        creatorId: input.creatorId,
        itemId: id,
      });
      return record;
    },

    publish(id) {
      const existing = items.get(id);
      if (!existing) throw new Error(`Unknown portfolio item: ${id}`);
      const next = Object.freeze({ ...existing, published: true });
      items.set(id, next);
      return next;
    },

    unpublish(id) {
      const existing = items.get(id);
      if (!existing) throw new Error(`Unknown portfolio item: ${id}`);
      const next = Object.freeze({ ...existing, published: false });
      items.set(id, next);
      return next;
    },

    list(creatorId) {
      return Object.freeze(
        [...items.values()].filter((i) => i.creatorId === creatorId),
      );
    },

    listPublished(creatorId) {
      return Object.freeze(this.list(creatorId).filter((i) => i.published));
    },

    clear() {
      items.clear();
    },
  };
}
