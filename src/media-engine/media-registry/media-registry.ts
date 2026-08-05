import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  MediaDescriptor,
  MediaKind,
  MediaRecord,
} from "../types.js";

export interface RegisterMediaInput {
  readonly id: string;
  readonly assetId: string;
  readonly kind?: MediaKind;
  readonly formatId?: string;
  readonly codecId?: string;
  readonly descriptor: MediaDescriptor;
}

export interface UpdateMediaInput {
  readonly kind?: MediaKind;
  readonly formatId?: string | null;
  readonly codecId?: string | null;
  readonly descriptor?: Partial<MediaDescriptor>;
}

export interface MediaRegistry {
  register(input: RegisterMediaInput): MediaRecord;
  get(id: string): MediaRecord | undefined;
  getByAssetId(assetId: string): readonly MediaRecord[];
  list(filter?: {
    assetId?: string;
    kind?: MediaKind;
    formatId?: string;
  }): readonly MediaRecord[];
  update(id: string, patch: UpdateMediaInput): MediaRecord;
  has(id: string): boolean;
  size(): number;
  clear(): void;
}

export interface MediaRegistryDeps {
  events: EventBus;
  /** Optional: validate asset IDs against Project & Asset Foundation */
  assetExists?: (assetId: string) => boolean;
}

/**
 * Media Registry — register media items linked to asset IDs with kind/format/codec refs.
 */
export function createMediaRegistry(deps: MediaRegistryDeps): MediaRegistry {
  const { events, assetExists } = deps;
  const media = new Map<string, MediaRecord>();

  return {
    register(input) {
      if (media.has(input.id)) {
        throw new Error(`Media already registered: ${input.id}`);
      }
      if (assetExists && !assetExists(input.assetId)) {
        throw new Error(`Asset not found: ${input.assetId}`);
      }
      const now = new Date();
      const record: MediaRecord = Object.freeze({
        id: input.id,
        assetId: input.assetId,
        kind: input.kind ?? "unknown",
        descriptor: Object.freeze({ ...input.descriptor }),
        createdAt: now,
        updatedAt: now,
        ...(input.formatId !== undefined ? { formatId: input.formatId } : {}),
        ...(input.codecId !== undefined ? { codecId: input.codecId } : {}),
      });
      media.set(record.id, record);
      events.publish("media.registered", {
        mediaId: record.id,
        assetId: record.assetId,
        kind: record.kind,
      });
      return record;
    },

    get(id) {
      return media.get(id);
    },

    getByAssetId(assetId) {
      return Object.freeze(
        [...media.values()].filter((m) => m.assetId === assetId),
      );
    },

    list(filter) {
      let items = [...media.values()];
      if (filter?.assetId) {
        items = items.filter((m) => m.assetId === filter.assetId);
      }
      if (filter?.kind) {
        items = items.filter((m) => m.kind === filter.kind);
      }
      if (filter?.formatId) {
        items = items.filter((m) => m.formatId === filter.formatId);
      }
      return Object.freeze(items);
    },

    update(id, patch) {
      const existing = media.get(id);
      if (!existing) {
        throw new Error(`Media not found: ${id}`);
      }

      let formatId: string | undefined = existing.formatId;
      if (patch.formatId === null) {
        formatId = undefined;
      } else if (patch.formatId !== undefined) {
        formatId = patch.formatId;
      }

      let codecId: string | undefined = existing.codecId;
      if (patch.codecId === null) {
        codecId = undefined;
      } else if (patch.codecId !== undefined) {
        codecId = patch.codecId;
      }

      const record: MediaRecord = Object.freeze({
        id: existing.id,
        assetId: existing.assetId,
        kind: patch.kind ?? existing.kind,
        descriptor: Object.freeze({
          ...existing.descriptor,
          ...(patch.descriptor ?? {}),
        }),
        createdAt: existing.createdAt,
        updatedAt: new Date(),
        ...(formatId !== undefined ? { formatId } : {}),
        ...(codecId !== undefined ? { codecId } : {}),
      });
      media.set(id, record);
      events.publish("media.updated", { mediaId: id });
      return record;
    },

    has(id) {
      return media.has(id);
    },

    size() {
      return media.size;
    },

    clear() {
      media.clear();
    },
  };
}
