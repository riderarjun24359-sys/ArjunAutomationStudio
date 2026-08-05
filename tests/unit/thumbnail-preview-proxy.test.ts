import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";
import { createPreviewGenerator } from "../../src/media-engine/preview-generator/preview-generator.js";
import { createProxyMediaManager } from "../../src/media-engine/proxy-media-manager/proxy-media-manager.js";
import { createThumbnailGenerator } from "../../src/media-engine/thumbnail-generator/thumbnail-generator.js";

describe("Thumbnail / Preview / Proxy generators", () => {
  it("produces logical artifact refs without real encoding", async () => {
    const events = createEventBus();
    const media = createMediaRegistry({ events });
    media.register({
      id: "src",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "stub://src.mp4", width: 1920, height: 1080 },
    });
    media.register({
      id: "proxy-media",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "stub://proxy.mp4", width: 960, height: 540 },
    });

    const thumbs = createThumbnailGenerator({ mediaRegistry: media, events });
    const previews = createPreviewGenerator({ mediaRegistry: media, events });
    const proxies = createProxyMediaManager({ mediaRegistry: media, events });

    const thumb = await thumbs.generate({ mediaId: "src", atMs: 1000 });
    expect(thumb.uri).toMatch(/^artifact:\/\/thumbnail\//);

    const preview = await previews.generate({
      mediaId: "src",
      resolutionProfileId: "res-720p",
    });
    expect(preview.kind).toBe("preview");

    const artifact = await proxies.createProxyArtifact("src");
    expect(artifact.kind).toBe("proxy");
    expect(proxies.hasProxy("src")).toBe(true);

    const link = proxies.link({
      sourceMediaId: "src",
      proxyMediaId: "proxy-media",
      profileId: "res-proxy-540",
    });
    expect(link.sourceMediaId).toBe("src");
  });
});
