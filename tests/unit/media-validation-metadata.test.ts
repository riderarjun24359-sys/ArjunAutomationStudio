import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createCodecRegistry } from "../../src/media-engine/codec-registry/codec-registry.js";
import { createFormatRegistry } from "../../src/media-engine/format-registry/format-registry.js";
import { createMediaMetadataExtraction } from "../../src/media-engine/media-metadata-extraction/media-metadata-extraction.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";
import { createMediaValidation } from "../../src/media-engine/media-validation/media-validation.js";
import { createResolutionManager } from "../../src/media-engine/resolution-manager/resolution-manager.js";

function setup() {
  const events = createEventBus();
  const formats = createFormatRegistry();
  formats.seedDefaults();
  const codecs = createCodecRegistry();
  codecs.seedDefaults();
  const resolutions = createResolutionManager();
  resolutions.seedDefaults();
  const media = createMediaRegistry({ events });
  const validation = createMediaValidation({
    mediaRegistry: media,
    formats,
    codecs,
    resolutions,
  });
  const metadata = createMediaMetadataExtraction({
    mediaRegistry: media,
    events,
  });
  return { media, validation, metadata };
}

describe("MediaValidation + MediaMetadataExtraction", () => {
  it("validates format/codec/kind alignment", () => {
    const { media, validation } = setup();
    media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-mp4",
      codecId: "codec-h264",
      descriptor: { uri: "stub://v.mp4", width: 1920, height: 1080 },
    });
    expect(validation.validate("m1").ok).toBe(true);

    media.register({
      id: "m2",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-unknown",
      descriptor: { uri: "stub://bad" },
    });
    const bad = validation.validate("m2");
    expect(bad.ok).toBe(false);
    expect(bad.issues.some((i) => i.code === "media.format_unknown")).toBe(
      true,
    );
  });

  it("extracts stub metadata from descriptors", async () => {
    const { media, metadata } = setup();
    media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-mp4",
      descriptor: {
        uri: "stub://v.mp4",
        width: 1280,
        height: 720,
        durationMs: 2500,
      },
    });
    const extracted = await metadata.extract("m1");
    expect(extracted.durationMs).toBe(2500);
    expect(extracted.width).toBe(1280);
    expect(extracted.source).toBe("stub");
    expect(metadata.getCached("m1")?.mediaId).toBe("m1");
  });
});
