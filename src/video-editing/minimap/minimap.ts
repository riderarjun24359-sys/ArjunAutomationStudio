import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { MinimapState } from "../types.js";
import type { ZoomNavigation } from "../zoom-navigation/zoom-navigation.js";
import type { Playhead } from "../playhead/playhead.js";

/**
 * Timeline minimap — overview of clip spans vs viewport/playhead.
 */
export interface TimelineMinimap {
  getState(): MinimapState;
  refresh(): MinimapState;
}

export function createTimelineMinimap(deps: {
  timeline: TimelineDataModel;
  timelineId: () => string;
  zoom: ZoomNavigation;
  playhead: Playhead;
}): TimelineMinimap {
  const { timeline, timelineId, zoom, playhead } = deps;

  function build(): MinimapState {
    const tl = timeline.getTimeline(timelineId());
    const view = zoom.getView();
    const clips = timeline.listClipsForTimeline(timelineId());
    const spans = clips.map((c) =>
      Object.freeze({
        clipId: c.id,
        trackId: c.trackId,
        startMs: c.startMs,
        endMs: c.startMs + (c.outPointMs - c.inPointMs),
      }),
    );
    return Object.freeze({
      durationMs: tl?.durationMs ?? 0,
      viewStartMs: view.viewStartMs,
      viewEndMs: view.viewEndMs,
      playheadMs: playhead.getState().timeMs,
      clipSpans: Object.freeze(spans),
    });
  }

  let state = build();

  return {
    getState() {
      return state;
    },
    refresh() {
      state = build();
      return state;
    },
  };
}
