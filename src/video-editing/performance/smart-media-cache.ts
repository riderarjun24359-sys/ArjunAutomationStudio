import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProxyWorkflow } from "./proxy-workflow.js";

export type MediaCacheKind = "metadata" | "waveform" | "proxy" | "thumbnail";

export interface MediaCacheEntry {
  readonly key: string;
  readonly mediaId: string;
  readonly kind: MediaCacheKind;
  readonly bytes: number;
  readonly preferProxy: boolean;
  readonly createdAt: Date;
  readonly lastAccessAt: Date;
  readonly value: Readonly<Record<string, string | number | boolean>>;
}

export interface SmartMediaCacheStats {
  readonly entries: number;
  readonly totalBytes: number;
  readonly hits: number;
  readonly misses: number;
  readonly evictions: number;
}

/**
 * Smart media cache — LRU eviction, proxy preference, integrates with proxy workflow.
 */
export interface SmartMediaCache {
  get(key: string): MediaCacheEntry | undefined;
  set(input: {
    key: string;
    mediaId: string;
    kind: MediaCacheKind;
    bytes?: number;
    value?: Readonly<Record<string, string | number | boolean>>;
  }): MediaCacheEntry;
  /** Resolve media id preferring proxy when available and preferred. */
  resolveMediaId(mediaId: string): string;
  setPreferProxy(prefer: boolean): void;
  prefersProxy(): boolean;
  evict(count?: number): number;
  evictUntilBytes(maxBytes: number): number;
  trimToLimit(): number;
  stats(): SmartMediaCacheStats;
  list(): readonly MediaCacheEntry[];
  clear(): void;
  maxEntries(): number;
  maxBytes(): number;
}

export function createSmartMediaCache(deps: {
  events: EventBus;
  sessionId: () => string;
  proxyWorkflow: ProxyWorkflow;
  maxEntries?: number;
  maxBytes?: number;
}): SmartMediaCache {
  const { events, sessionId, proxyWorkflow } = deps;
  const maxEntries = deps.maxEntries ?? 256;
  const maxBytes = deps.maxBytes ?? 8 * 1024 * 1024;
  const byKey = new Map<string, MediaCacheEntry>();
  let hits = 0;
  let misses = 0;
  let evictions = 0;
  let preferProxy = true;

  function totalBytes(): number {
    let n = 0;
    for (const e of byKey.values()) {
      n += e.bytes;
    }
    return n;
  }

  function touch(entry: MediaCacheEntry): MediaCacheEntry {
    const next = Object.freeze({
      ...entry,
      lastAccessAt: new Date(),
    });
    byKey.set(entry.key, next);
    return next;
  }

  function lruKeys(): string[] {
    return [...byKey.values()]
      .sort((a, b) => a.lastAccessAt.getTime() - b.lastAccessAt.getTime())
      .map((e) => e.key);
  }

  function evictOne(): boolean {
    const keys = lruKeys();
    const victim = keys[0];
    if (!victim) {
      return false;
    }
    byKey.delete(victim);
    evictions += 1;
    events.publish("video-editing.cache.evicted", {
      sessionId: sessionId(),
      key: victim,
    });
    return true;
  }

  function enforceLimits(): void {
    while (byKey.size > maxEntries || totalBytes() > maxBytes) {
      if (!evictOne()) {
        break;
      }
    }
  }

  return {
    get(key) {
      const entry = byKey.get(key);
      if (!entry) {
        misses += 1;
        return undefined;
      }
      hits += 1;
      return touch(entry);
    },

    set(input) {
      const prefer = preferProxy && proxyWorkflow.prefersProxy();
      const entry: MediaCacheEntry = Object.freeze({
        key: input.key,
        mediaId: input.mediaId,
        kind: input.kind,
        bytes: input.bytes ?? 256,
        preferProxy: prefer,
        createdAt: new Date(),
        lastAccessAt: new Date(),
        value: Object.freeze({ ...(input.value ?? {}) }),
      });
      byKey.set(input.key, entry);
      enforceLimits();
      events.publish("video-editing.cache.put", {
        sessionId: sessionId(),
        key: entry.key,
        kind: entry.kind,
        mediaId: entry.mediaId,
      });
      return entry;
    },

    resolveMediaId(mediaId) {
      if (!preferProxy || !proxyWorkflow.prefersProxy()) {
        return mediaId;
      }
      return proxyWorkflow.resolveProxyMediaId(mediaId) ?? mediaId;
    },

    setPreferProxy(prefer) {
      preferProxy = prefer;
      proxyWorkflow.setPreferProxy(prefer);
    },

    prefersProxy() {
      return preferProxy && proxyWorkflow.prefersProxy();
    },

    evict(count = 1) {
      let n = 0;
      for (let i = 0; i < count; i += 1) {
        if (!evictOne()) {
          break;
        }
        n += 1;
      }
      return n;
    },

    evictUntilBytes(targetMax) {
      let n = 0;
      while (totalBytes() > targetMax) {
        if (!evictOne()) {
          break;
        }
        n += 1;
      }
      return n;
    },

    trimToLimit() {
      const before = byKey.size;
      enforceLimits();
      return Math.max(0, before - byKey.size);
    },

    stats() {
      return Object.freeze({
        entries: byKey.size,
        totalBytes: totalBytes(),
        hits,
        misses,
        evictions,
      });
    },

    list() {
      return Object.freeze([...byKey.values()]);
    },

    clear() {
      byKey.clear();
    },

    maxEntries() {
      return maxEntries;
    },

    maxBytes() {
      return maxBytes;
    },
  };
}
