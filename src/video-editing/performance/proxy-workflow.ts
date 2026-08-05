import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProxyMediaManager } from "../../media-engine/proxy-media-manager/proxy-media-manager.js";
import type { MediaRegistry } from "../../media-engine/media-registry/media-registry.js";

/**
 * Proxy workflow — integrate Media Engine Proxy Media Manager for preview.
 */
export interface ProxyWorkflow {
  ensureProxy(mediaId: string): Promise<string | undefined>;
  resolveProxyMediaId(mediaId: string): string | undefined;
  setPreferProxy(prefer: boolean): void;
  prefersProxy(): boolean;
  listLinkedProxies(): readonly { sourceMediaId: string; proxyMediaId: string }[];
}

export function createProxyWorkflow(deps: {
  events: EventBus;
  sessionId: () => string;
  proxies: ProxyMediaManager;
  media: MediaRegistry;
}): ProxyWorkflow {
  const { events, sessionId, proxies, media } = deps;
  let preferProxy = true;

  return {
    async ensureProxy(mediaId) {
      if (!media.has(mediaId)) {
        throw new Error(`Media not found: ${mediaId}`);
      }
      const existing = proxies.listForSource(mediaId)[0];
      if (existing) {
        return existing.proxyMediaId;
      }
      const artifact = await proxies.createProxyArtifact(mediaId);
      // Register a logical proxy media entry if createProxyArtifact only made an artifact
      const proxyMediaId = `proxy-media-${mediaId}`;
      if (!media.has(proxyMediaId)) {
        const source = media.get(mediaId)!;
        media.register({
          id: proxyMediaId,
          assetId: source.assetId,
          kind: source.kind,
          descriptor: {
            uri: artifact.uri,
            ...(source.descriptor.durationMs !== undefined
              ? { durationMs: source.descriptor.durationMs }
              : {}),
          },
        });
      }
      try {
        proxies.link({
          sourceMediaId: mediaId,
          proxyMediaId,
        });
      } catch {
        // already linked
      }
      events.publish("video-editing.proxy.ready", {
        sessionId: sessionId(),
        mediaId,
        proxyMediaId,
      });
      return proxyMediaId;
    },

    resolveProxyMediaId(mediaId) {
      if (!preferProxy) {
        return undefined;
      }
      const linked = proxies.listForSource(mediaId)[0];
      return linked?.proxyMediaId;
    },

    setPreferProxy(prefer) {
      preferProxy = prefer;
    },

    prefersProxy() {
      return preferProxy;
    },

    listLinkedProxies() {
      const out: { sourceMediaId: string; proxyMediaId: string }[] = [];
      for (const m of media.list()) {
        for (const link of proxies.listForSource(m.id)) {
          out.push({
            sourceMediaId: link.sourceMediaId,
            proxyMediaId: link.proxyMediaId,
          });
        }
      }
      return Object.freeze(out);
    },
  };
}
