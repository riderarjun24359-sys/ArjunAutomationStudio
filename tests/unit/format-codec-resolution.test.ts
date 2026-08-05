import { describe, expect, it } from "vitest";
import { createCodecRegistry } from "../../src/media-engine/codec-registry/codec-registry.js";
import { createFormatRegistry } from "../../src/media-engine/format-registry/format-registry.js";
import { createResolutionManager } from "../../src/media-engine/resolution-manager/resolution-manager.js";

describe("FormatRegistry / CodecRegistry / ResolutionManager", () => {
  it("seeds format catalog and finds by extension", () => {
    const formats = createFormatRegistry();
    formats.seedDefaults();
    expect(formats.size()).toBeGreaterThan(0);
    expect(formats.findByExtension(".mp4")?.id).toBe("fmt-mp4");
    expect(formats.list({ mediaKind: "audio" }).length).toBeGreaterThan(0);
  });

  it("seeds codec catalog filtered by format", () => {
    const codecs = createCodecRegistry();
    codecs.seedDefaults();
    const forMp4 = codecs.list({ formatId: "fmt-mp4", mediaKind: "video" });
    expect(forMp4.some((c) => c.id === "codec-h264")).toBe(true);
  });

  it("normalizes and compares resolution profiles", () => {
    const resolutions = createResolutionManager();
    resolutions.seedDefaults();
    const norm = resolutions.normalize(1919, 1079);
    expect(norm.nearest?.id).toBe("res-1080p");
    expect(
      resolutions.compare(
        { width: 1280, height: 720 },
        { width: 1920, height: 1080 },
      ),
    ).toBe(-1);
    expect(resolutions.matchesProfile(1920, 1080, "res-1080p")).toBe(true);
  });
});
