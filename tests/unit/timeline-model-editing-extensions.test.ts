import { describe, expect, it } from "vitest";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";
import { createMediaRegistry } from "../../src/media-engine/media-registry/media-registry.js";
import { createTimelineDataModel } from "../../src/media-engine/timeline-data-model/timeline-data-model.js";

describe("TimelineDataModel editing extensions", () => {
  it("updates/removes clips and tracks; supports snapshot round-trip", () => {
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
    timeline.addTrack({ id: "tr2", timelineId: "tl1", name: "V2", kind: "video" });
    timeline.addClip({
      id: "c1",
      trackId: "tr1",
      mediaId: "m1",
      inPointMs: 0,
      outPointMs: 2000,
      startMs: 0,
    });

    timeline.updateClip("c1", { startMs: 250, inPointMs: 100 });
    expect(timeline.getClip("c1")?.startMs).toBe(250);

    timeline.reorderTracks("tl1", ["tr2", "tr1"]);
    expect(timeline.listTracks("tl1")[0]?.id).toBe("tr2");

    const snap = timeline.exportSnapshot("tl1");
    expect(snap.clips).toHaveLength(1);

    timeline.removeClip("c1");
    expect(timeline.getClip("c1")).toBeUndefined();
    timeline.importSnapshot(snap);
    expect(timeline.getClip("c1")?.startMs).toBe(250);

    timeline.updateTimeline("tl1", { durationMs: 9000 });
    expect(timeline.getTimeline("tl1")?.durationMs).toBe(9000);
  });
});
