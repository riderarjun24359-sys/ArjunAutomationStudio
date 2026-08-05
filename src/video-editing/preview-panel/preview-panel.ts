import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { PreviewState } from "../types.js";

/**
 * Preview Panel controller — stub renderer (no real decode).
 * Sprint 19: fullscreen, loop, playback rate, proxy-aware source.
 */
export interface PreviewPanelController {
  getState(): PreviewState;
  refresh(timeMs: number): PreviewState;
  setFullscreen(fullscreen: boolean): PreviewState;
  toggleFullscreen(): PreviewState;
  setLoopEnabled(enabled: boolean): PreviewState;
  setPlaybackRate(rate: number): PreviewState;
  setProxyResolver(
    resolver: (mediaId: string) => string | undefined,
  ): void;
}

export function createPreviewPanelController(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
}): PreviewPanelController {
  const { events, timeline, timelineId, sessionId } = deps;

  let fullscreen = false;
  let loopEnabled = false;
  let playbackRate = 1;
  let proxyResolver: ((mediaId: string) => string | undefined) | undefined;

  let state: PreviewState = Object.freeze({
    timeMs: 0,
    frameIndex: 0,
    frameRate: 24,
    stubFrameUri: "stub://preview/frame-0",
    fullscreen: false,
    loopEnabled: false,
    playbackRate: 1,
    usingProxy: false,
  });

  function build(timeMs: number): PreviewState {
    const tl = timeline.getTimeline(timelineId());
    const frameRate = tl?.frameRate ?? 24;
    const frameIndex = Math.floor((timeMs / 1000) * frameRate);
    const clips = timeline.listClipsForTimeline(timelineId());
    const active = clips.find((c) => {
      const end = c.startMs + (c.outPointMs - c.inPointMs);
      return timeMs >= c.startMs && timeMs < end;
    });
    const proxyMediaId =
      active && proxyResolver ? proxyResolver(active.mediaId) : undefined;
    const usingProxy = proxyMediaId !== undefined;
    const mediaId = usingProxy ? proxyMediaId : active?.mediaId;
    return Object.freeze({
      timeMs,
      frameIndex,
      frameRate,
      stubFrameUri: usingProxy
        ? `stub://preview/proxy/frame-${frameIndex}`
        : `stub://preview/frame-${frameIndex}`,
      fullscreen,
      loopEnabled,
      playbackRate,
      usingProxy,
      ...(active !== undefined ? { sourceClipId: active.id } : {}),
      ...(mediaId !== undefined ? { mediaId } : {}),
      ...(proxyMediaId !== undefined ? { proxyMediaId } : {}),
    });
  }

  function publish(next: PreviewState): PreviewState {
    state = next;
    events.publish("video-editing.preview.updated", {
      sessionId: sessionId(),
      timeMs: state.timeMs,
      frameIndex: state.frameIndex,
      fullscreen: state.fullscreen,
      usingProxy: state.usingProxy,
      ...(state.sourceClipId !== undefined
        ? { sourceClipId: state.sourceClipId }
        : {}),
    });
    return state;
  }

  return {
    getState() {
      return state;
    },

    refresh(timeMs) {
      return publish(build(timeMs));
    },

    setFullscreen(next) {
      fullscreen = next;
      return publish(build(state.timeMs));
    },

    toggleFullscreen() {
      return this.setFullscreen(!fullscreen);
    },

    setLoopEnabled(enabled) {
      loopEnabled = enabled;
      return publish(build(state.timeMs));
    },

    setPlaybackRate(rate) {
      if (rate <= 0) {
        throw new Error("playbackRate must be > 0");
      }
      playbackRate = rate;
      return publish(build(state.timeMs));
    },

    setProxyResolver(resolver) {
      proxyResolver = resolver;
    },
  };
}
