import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";

describe("MediaRegistry", () => {
  it("registers media linked to asset IDs with kind/format/codec", () => {
    const events = createEventBus();
    const registered = vi.fn();
    events.subscribe("media.registered", registered);
    const media = createMediaRegistry({
      events,
      assetExists: (id) => id === "asset-1",
    });

    const record = media.register({
      id: "m1",
      assetId: "asset-1",
      kind: "video",
      formatId: "fmt-mp4",
      codecId: "codec-h264",
      descriptor: {
        uri: "stub://clip.mp4",
        width: 1920,
        height: 1080,
        durationMs: 5000,
      },
    });

    expect(record.assetId).toBe("asset-1");
    expect(media.getByAssetId("asset-1")).toHaveLength(1);
    expect(registered).toHaveBeenCalledWith({
      mediaId: "m1",
      assetId: "asset-1",
      kind: "video",
    });
  });

  it("rejects unknown asset IDs when validator provided", () => {
    const media = createMediaRegistry({
      events: createEventBus(),
      assetExists: () => false,
    });
    expect(() =>
      media.register({
        id: "m1",
        assetId: "missing",
        descriptor: { uri: "stub://x" },
      }),
    ).toThrow(/Asset not found/);
  });

  it("updates and clears optional format/codec refs", () => {
    const media = createMediaRegistry({ events: createEventBus() });
    media.register({
      id: "m1",
      assetId: "a1",
      formatId: "fmt-mp4",
      codecId: "codec-h264",
      descriptor: { uri: "stub://x" },
    });
    media.update("m1", { formatId: null, kind: "audio" });
    expect(media.get("m1")?.formatId).toBeUndefined();
    expect(media.get("m1")?.kind).toBe("audio");
    expect(media.get("m1")?.codecId).toBe("codec-h264");
  });
});
