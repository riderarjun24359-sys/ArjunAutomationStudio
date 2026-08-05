import { describe, expect, it } from "vitest";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";
import { createBackgroundProcessingQueue } from "../../src/media-engine/background-processing-queue/background-processing-queue.js";
import { createCodecRegistry } from "../../src/media-engine/codec-registry/codec-registry.js";
import { createFormatRegistry } from "../../src/media-engine/format-registry/format-registry.js";
import { createMediaDiagnostics } from "../../src/media-engine/media-diagnostics/media-diagnostics.js";
import { createMediaHealthMonitor } from "../../src/media-engine/media-health-monitor/media-health-monitor.js";
import { createMediaPipelineManager } from "../../src/media-engine/media-pipeline-manager/media-pipeline-manager.js";
import { createMediaMetadataExtraction } from "../../src/media-engine/media-metadata-extraction/media-metadata-extraction.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";
import { createMediaValidation } from "../../src/media-engine/media-validation/media-validation.js";
import { createPreviewGenerator } from "../../src/media-engine/preview-generator/preview-generator.js";
import { createProcessingStatusMonitor } from "../../src/media-engine/processing-status-monitor/processing-status-monitor.js";
import { createProxyMediaManager } from "../../src/media-engine/proxy-media-manager/proxy-media-manager.js";
import { createResolutionManager } from "../../src/media-engine/resolution-manager/resolution-manager.js";
import { createThumbnailGenerator } from "../../src/media-engine/thumbnail-generator/thumbnail-generator.js";
import { createTimelineDataModel } from "../../src/media-engine/timeline-data-model/timeline-data-model.js";

describe("TimelineDataModel / Diagnostics / Health", () => {
  it("models tracks, clips, markers without being an editor", () => {
    const events = createStudioKernel().events;
    const media = createMediaRegistry({ events });
    media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "stub://v.mp4", durationMs: 5000 },
    });
    const timeline = createTimelineDataModel({ events, mediaRegistry: media });
    timeline.createTimeline({ id: "tl1", name: "Cut", projectId: "p1" });
    timeline.addTrack({ id: "tr1", timelineId: "tl1", name: "V1", kind: "video" });
    timeline.addClip({
      id: "c1",
      trackId: "tr1",
      mediaId: "m1",
      inPointMs: 0,
      outPointMs: 2000,
      startMs: 0,
      name: "Head",
    });
    timeline.addMarker({
      id: "mk1",
      timelineId: "tl1",
      timeMs: 1000,
      label: "Beat",
    });
    expect(timeline.listClipsForTimeline("tl1")).toHaveLength(1);
    expect(timeline.listMarkers("tl1")[0]?.label).toBe("Beat");
  });

  it("collects diagnostic findings for validation and missing proxies", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const events = kernel.events;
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
    const thumbnails = createThumbnailGenerator({ mediaRegistry: media, events });
    const previews = createPreviewGenerator({ mediaRegistry: media, events });
    const proxies = createProxyMediaManager({ mediaRegistry: media, events });
    const queue = createBackgroundProcessingQueue({ events });
    const pipeline = createMediaPipelineManager({
      events,
      mediaRegistry: media,
      queue,
      validation,
      metadata,
      thumbnails,
      previews,
      proxies,
    });
    const status = createProcessingStatusMonitor({ events, queue, pipeline });
    const diagnostics = createMediaDiagnostics({
      mediaRegistry: media,
      validation,
      queue,
      pipeline,
      proxies,
      status,
    });

    media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-unknown",
      descriptor: { uri: "stub://bad.mp4", width: 100, height: 100 },
    });

    const report = diagnostics.collect();
    expect(report.summary.errors).toBeGreaterThan(0);
    expect(
      report.findings.some((f) => f.category === "validation"),
    ).toBe(true);
    expect(
      report.findings.some((f) => f.category === "missing-proxy"),
    ).toBe(true);

    const lifecycle: "created" | "booted" | "shutdown" = "booted";
    const health = createMediaHealthMonitor({
      kernelHealth: kernel.health,
      lifecycle: () => lifecycle,
      mediaRegistry: media,
      formats,
      queue,
    });
    health.registerProbes();
    expect(health.probeLocal().every((p) => p.status === "healthy")).toBe(true);
  });
});
