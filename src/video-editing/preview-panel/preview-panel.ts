import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { PreviewState } from "../types.js";

/**
 * Preview Panel controller — stub renderer (no real decode).
 */
export interface PreviewPanelController {
  getState(): PreviewState;
  refresh(timeMs: number): PreviewState;
}

export function createPreviewPanelController(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
}): PreviewPanelController {
  const { events, timeline, timelineId, sessionId } = deps;

  let state: PreviewState = Object.freeze({
    timeMs: 0,
    frameIndex: 0,
    frameRate: 24,
    stubFrameUri: "stub://preview/frame-0",
  });

  return {
    getState() {
      return state;
    },

    refresh(timeMs) {
      const tl = timeline.getTimeline(timelineId());
      const frameRate = tl?.frameRate ?? 24;
      const frameIndex = Math.floor((timeMs / 1000) * frameRate);
      const clips = timeline.listClipsForTimeline(timelineId());
      const active = clips.find((c) => {
        const end = c.startMs + (c.outPointMs - c.inPointMs);
        return timeMs >= c.startMs && timeMs < end;
      });
      state = Object.freeze({
        timeMs,
        frameIndex,
        frameRate,
        stubFrameUri: `stub://preview/frame-${frameIndex}`,
        ...(active !== undefined
          ? { sourceClipId: active.id, mediaId: active.mediaId }
          : {}),
      });
      events.publish("video-editing.preview.updated", {
        sessionId: sessionId(),
        timeMs: state.timeMs,
        frameIndex: state.frameIndex,
        ...(state.sourceClipId !== undefined
          ? { sourceClipId: state.sourceClipId }
          : {}),
      });
      return state;
    },
  };
}
