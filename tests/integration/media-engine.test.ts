import { describe, expect, it, vi } from "vitest";
import { createMediaEngine } from "../../src/media-engine/media-engine.js";
import { createProjectAssetFoundation } from "../../src/project-asset-foundation/foundation.js";

describe("Media Engine Foundation integration", () => {
  it("boots with services, feature flag, module capability, and health probes", async () => {
    const engine = createMediaEngine();
    const onBoot = vi.fn();
    engine.kernel.events.subscribe("media-engine.booted", onBoot);

    engine.boot();

    expect(engine.lifecycle).toBe("booted");
    expect(engine.kernel.lifecycle).toBe("booted");
    expect(onBoot).toHaveBeenCalledWith({ version: engine.version });
    expect(engine.kernel.services.has("media-engine.engine")).toBe(true);
    expect(engine.kernel.featureFlags.isEnabled("media-engine.foundation")).toBe(
      true,
    );
    expect(
      engine.kernel.modules
        .get("M0")
        ?.capabilities.some((c) => c.id === "media-engine-foundation"),
    ).toBe(true);
    expect(engine.kernel.modules.get("M6")?.status).toBe("kernel");
    expect(engine.formats.size()).toBeGreaterThan(0);

    const health = await engine.kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some((c) => c.componentId === "media-engine"),
    ).toBe(true);
  });

  it("runs register → validate → pipeline → timeline → diagnostics flow with assets", async () => {
    const foundation = createProjectAssetFoundation();
    const engine = createMediaEngine({ foundation });
    engine.boot();

    foundation.projects.create({ id: "p1", name: "Show" });
    const asset = foundation.assets.register({
      id: "asset-1",
      projectId: "p1",
      name: "A-Cam",
      kind: "video",
    });

    const media = engine.media.register({
      id: "media-1",
      assetId: asset.id,
      kind: "video",
      formatId: "fmt-mp4",
      codecId: "codec-h264",
      descriptor: {
        uri: "stub://acam.mp4",
        width: 1920,
        height: 1080,
        durationMs: 10_000,
        frameRate: 24,
      },
    });

    expect(engine.validation.validate(media.id).ok).toBe(true);

    const run = await engine.pipeline.run("default-ingest", media.id);
    expect(run.status).toBe("completed");
    expect(engine.metadata.getCached(media.id)?.durationMs).toBe(10_000);
    expect(engine.thumbnails.get(media.id)?.uri).toMatch(/thumbnail/);
    expect(engine.previews.get(media.id)?.uri).toMatch(/preview/);
    expect(engine.proxies.hasProxy(media.id)).toBe(true);

    engine.timeline.createTimeline({
      id: "tl-1",
      name: "Assembly",
      projectId: "p1",
      durationMs: 10_000,
    });
    engine.timeline.addTrack({
      id: "v1",
      timelineId: "tl-1",
      name: "V1",
      kind: "video",
    });
    engine.timeline.addClip({
      id: "clip-1",
      trackId: "v1",
      mediaId: media.id,
      inPointMs: 0,
      outPointMs: 4000,
      startMs: 0,
    });
    expect(engine.timeline.listClipsForTimeline("tl-1")).toHaveLength(1);

    const snap = engine.status.snapshot();
    expect(snap.pipelines.completed).toBe(1);
    expect(snap.jobs.failed).toBe(0);

    const report = engine.diagnostics.collect({
      mediaIds: [media.id],
      checkMissingProxies: true,
    });
    expect(
      report.findings.filter(
        (f) => f.category === "missing-proxy" && f.mediaId === media.id,
      ),
    ).toHaveLength(0);

    expect(engine.media.getByAssetId(asset.id)[0]?.id).toBe(media.id);
  });
});
