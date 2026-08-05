import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaArtifactRef, ProxyLink } from "../types.js";

export interface RegisterProxyInput {
  readonly id?: string;
  readonly sourceMediaId: string;
  readonly proxyMediaId: string;
  readonly profileId?: string;
  readonly artifactUri?: string;
}

export interface ProxyMediaManager {
  link(input: RegisterProxyInput): ProxyLink;
  /** Create a logical proxy artifact for source media (stub; no encoding). */
  createProxyArtifact(
    sourceMediaId: string,
    profileId?: string,
  ): Promise<MediaArtifactRef>;
  get(id: string): ProxyLink | undefined;
  listForSource(sourceMediaId: string): readonly ProxyLink[];
  list(): readonly ProxyLink[];
  hasProxy(sourceMediaId: string): boolean;
  clear(): void;
}

export interface ProxyMediaManagerDeps {
  mediaRegistry: MediaRegistry;
  events: EventBus;
}

/**
 * Proxy Media Manager — register/link proxy derivatives to source media.
 */
export function createProxyMediaManager(
  deps: ProxyMediaManagerDeps,
): ProxyMediaManager {
  const { mediaRegistry, events } = deps;
  const links = new Map<string, ProxyLink>();
  const artifacts = new Map<string, MediaArtifactRef>();
  let seq = 0;
  let artifactSeq = 0;

  return {
    link(input) {
      if (!mediaRegistry.has(input.sourceMediaId)) {
        throw new Error(`Source media not found: ${input.sourceMediaId}`);
      }
      if (!mediaRegistry.has(input.proxyMediaId)) {
        throw new Error(`Proxy media not found: ${input.proxyMediaId}`);
      }
      if (input.sourceMediaId === input.proxyMediaId) {
        throw new Error("Proxy media cannot be the same as source media");
      }
      const id = input.id ?? `proxy_${++seq}`;
      if (links.has(id)) {
        throw new Error(`Proxy link already exists: ${id}`);
      }
      const record: ProxyLink = Object.freeze({
        id,
        sourceMediaId: input.sourceMediaId,
        proxyMediaId: input.proxyMediaId,
        createdAt: new Date(),
        ...(input.profileId !== undefined
          ? { profileId: input.profileId }
          : {}),
        ...(input.artifactUri !== undefined
          ? { artifactUri: input.artifactUri }
          : {}),
      });
      links.set(id, record);
      events.publish("media.proxy.linked", {
        linkId: id,
        sourceMediaId: record.sourceMediaId,
        proxyMediaId: record.proxyMediaId,
      });
      return record;
    },

    async createProxyArtifact(sourceMediaId, profileId = "res-proxy-540") {
      if (!mediaRegistry.has(sourceMediaId)) {
        throw new Error(`Source media not found: ${sourceMediaId}`);
      }
      const id = `proxy_art_${++artifactSeq}`;
      const artifact: MediaArtifactRef = Object.freeze({
        id,
        mediaId: sourceMediaId,
        kind: "proxy",
        uri: `artifact://proxy/${sourceMediaId}/${id}?profile=${profileId}`,
        createdAt: new Date(),
        meta: Object.freeze({ profileId }),
      });
      artifacts.set(sourceMediaId, artifact);
      events.publish("media.proxy.generated", {
        mediaId: sourceMediaId,
        artifactId: artifact.id,
        uri: artifact.uri,
      });
      return artifact;
    },

    get(id) {
      return links.get(id);
    },

    listForSource(sourceMediaId) {
      return Object.freeze(
        [...links.values()].filter((l) => l.sourceMediaId === sourceMediaId),
      );
    },

    list() {
      return Object.freeze([...links.values()]);
    },

    hasProxy(sourceMediaId) {
      return (
        [...links.values()].some((l) => l.sourceMediaId === sourceMediaId) ||
        artifacts.has(sourceMediaId)
      );
    },

    clear() {
      links.clear();
      artifacts.clear();
    },
  };
}
