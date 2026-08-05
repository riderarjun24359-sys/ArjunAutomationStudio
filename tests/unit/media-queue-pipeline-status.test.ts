import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createBackgroundProcessingQueue } from "../../src/media-engine/background-processing-queue/background-processing-queue.js";
import { createCodecRegistry } from "../../src/media-engine/codec-registry/codec-registry.js";
import { createFormatRegistry } from "../../src/media-engine/format-registry/format-registry.js";
import { createMediaMetadataExtraction } from "../../src/media-engine/media-metadata-extraction/media-metadata-extraction.js";
import { createMediaPipelineManager } from "../../src/media-engine/media-pipeline-manager/media-pipeline-manager.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";
import { createMediaValidation } from "../../src/media-engine/media-validation/media-validation.js";
import { createPreviewGenerator } from "../../src/media-engine/preview-generator/preview-generator.js";
import { createProcessingStatusMonitor } from "../../src/media-engine/processing-status-monitor/processing-status-monitor.js";
import { createProxyMediaManager } from "../../src/media-engine/proxy-media-manager/proxy-media-manager.js";
import { createResolutionManager } from "../../src/media-engine/resolution-manager/resolution-manager.js";
import { createThumbnailGenerator } from "../../src/media-engine/thumbnail-generator/thumbnail-generator.js";

function setupPipeline() {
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
  status.start();
  return { events, media, queue, pipeline, status, metadata, thumbnails, previews, proxies };
}

describe("BackgroundQueue / Pipeline / StatusMonitor", () => {
  it("processes queued jobs asynchronously via processJob", async () => {
    const events = createEventBus();
    const queue = createBackgroundProcessingQueue({ events });
    const handler = vi.fn();
    const job = queue.enqueue({
      kind: "custom",
      handler,
    });
    const done = await queue.processJob(job.id);
    expect(done.status).toBe("completed");
    expect(handler).toHaveBeenCalled();
  });

  it("runs default pipeline stages and updates status", async () => {
    const { media, pipeline, status, metadata, thumbnails, previews, proxies } =
      setupPipeline();
    media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-mp4",
      codecId: "codec-h264",
      descriptor: {
        uri: "stub://v.mp4",
        width: 1920,
        height: 1080,
        durationMs: 3000,
      },
    });
    pipeline.define({ id: "ingest", name: "Ingest" });
    const run = await pipeline.run("ingest", "m1");
    expect(run.status).toBe("completed");
    expect(run.completedStages).toEqual([
      "validate",
      "metadata",
      "thumbnail",
      "preview",
      "proxy",
    ]);
    expect(metadata.getCached("m1")).toBeDefined();
    expect(thumbnails.get("m1")).toBeDefined();
    expect(previews.get("m1")).toBeDefined();
    expect(proxies.hasProxy("m1")).toBe(true);
    const snap = status.snapshot();
    expect(snap.jobs.completed).toBeGreaterThan(0);
    expect(snap.pipelines.completed).toBe(1);
  });
});
