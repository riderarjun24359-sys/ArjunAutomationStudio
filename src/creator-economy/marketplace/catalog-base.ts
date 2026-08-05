import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  CatalogItemStatus,
  CatalogListing,
  LicenseType,
} from "../types.js";
import type { CreatorProfileService } from "../identity/creator-profile.js";

export type CatalogKind = "asset" | "service" | "plugin" | "template";

export interface CatalogService {
  readonly kind: CatalogKind;
  create(input: {
    id?: string;
    creatorId: string;
    title: string;
    description?: string;
    categoryId?: string;
    tags?: readonly string[];
    priceMinor?: number;
    currency?: string;
    licenseTypes?: readonly LicenseType[];
  }): CatalogListing;
  submit(id: string): CatalogListing;
  publish(id: string): CatalogListing;
  reject(id: string): CatalogListing;
  suspend(id: string): CatalogListing;
  get(id: string): CatalogListing | undefined;
  list(filter?: {
    creatorId?: string;
    status?: CatalogItemStatus;
    categoryId?: string;
  }): readonly CatalogListing[];
  clear(): void;
}

let globalSeq = 0;

export function createCatalogService(
  kind: CatalogKind,
  deps: { events: EventBus; profiles: CreatorProfileService },
): CatalogService {
  const items = new Map<string, CatalogListing>();

  function require(id: string): CatalogListing {
    const item = items.get(id);
    if (!item) throw new Error(`Unknown ${kind} listing: ${id}`);
    return item;
  }

  function setStatus(id: string, status: CatalogItemStatus): CatalogListing {
    const existing = require(id);
    const next: CatalogListing = Object.freeze({
      ...existing,
      status,
      updatedAt: new Date(),
      ...(status === "published" ? { publishedAt: new Date() } : {}),
    });
    items.set(id, next);
    deps.events.publish("creator-economy.catalog.status", {
      kind,
      listingId: id,
      status,
    });
    return next;
  }

  return {
    kind,

    create(input) {
      if (!deps.profiles.get(input.creatorId)) {
        throw new Error(`Unknown creator: ${input.creatorId}`);
      }
      globalSeq += 1;
      const id = input.id ?? `${kind}-${globalSeq}`;
      if (items.has(id)) throw new Error(`Listing already exists: ${id}`);
      const now = new Date();
      const record: CatalogListing = {
        id,
        creatorId: input.creatorId,
        title: input.title.trim(),
        tags: Object.freeze([...(input.tags ?? [])]),
        status: "draft",
        priceMinor: input.priceMinor ?? 0,
        currency: input.currency ?? "USD",
        licenseTypes: Object.freeze([
          ...(input.licenseTypes ?? ["personal", "commercial"]),
        ]),
        createdAt: now,
        updatedAt: now,
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.categoryId !== undefined
          ? { categoryId: input.categoryId }
          : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("creator-economy.catalog.created", {
        kind,
        listingId: id,
        creatorId: input.creatorId,
      });
      return record;
    },

    submit(id) {
      const existing = require(id);
      if (existing.status !== "draft" && existing.status !== "rejected") {
        throw new Error(`Cannot submit listing in status ${existing.status}`);
      }
      return setStatus(id, "submitted");
    },

    publish(id) {
      const existing = require(id);
      if (existing.status !== "submitted" && existing.status !== "draft") {
        throw new Error(`Cannot publish listing in status ${existing.status}`);
      }
      return setStatus(id, "published");
    },

    reject(id) {
      return setStatus(id, "rejected");
    },

    suspend(id) {
      return setStatus(id, "suspended");
    },

    get(id) {
      return items.get(id);
    },

    list(filter) {
      let result = [...items.values()];
      if (filter?.creatorId) {
        result = result.filter((i) => i.creatorId === filter.creatorId);
      }
      if (filter?.status) {
        result = result.filter((i) => i.status === filter.status);
      }
      if (filter?.categoryId) {
        result = result.filter((i) => i.categoryId === filter.categoryId);
      }
      return Object.freeze(result);
    },

    clear() {
      items.clear();
    },
  };
}
