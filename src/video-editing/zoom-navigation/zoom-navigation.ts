import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ZoomViewState } from "../types.js";

export interface ZoomNavigation {
  getView(): ZoomViewState;
  setZoom(pixelsPerSecond: number): ZoomViewState;
  zoomIn(factor?: number): ZoomViewState;
  zoomOut(factor?: number): ZoomViewState;
  scrollTo(viewStartMs: number): ZoomViewState;
  scrollBy(deltaMs: number): ZoomViewState;
  fitToDuration(durationMs: number, viewportWidthPx?: number): ZoomViewState;
}

const MIN_PPS = 1;
const MAX_PPS = 1000;
const DEFAULT_WINDOW_MS = 10_000;

export function createZoomNavigation(deps: {
  events: EventBus;
  sessionId: () => string;
}): ZoomNavigation {
  const { events, sessionId } = deps;
  let pixelsPerSecond = 50;
  let viewStartMs = 0;
  let viewEndMs = DEFAULT_WINDOW_MS;

  function emit(): ZoomViewState {
    const state: ZoomViewState = Object.freeze({
      pixelsPerSecond,
      viewStartMs,
      viewEndMs,
    });
    events.publish("video-editing.zoom.changed", {
      sessionId: sessionId(),
      ...state,
    });
    return state;
  }

  function windowMs(): number {
    return Math.max(1, viewEndMs - viewStartMs);
  }

  return {
    getView() {
      return Object.freeze({ pixelsPerSecond, viewStartMs, viewEndMs });
    },

    setZoom(pps) {
      pixelsPerSecond = Math.min(MAX_PPS, Math.max(MIN_PPS, pps));
      return emit();
    },

    zoomIn(factor = 1.25) {
      pixelsPerSecond = Math.min(MAX_PPS, pixelsPerSecond * factor);
      return emit();
    },

    zoomOut(factor = 1.25) {
      pixelsPerSecond = Math.max(MIN_PPS, pixelsPerSecond / factor);
      return emit();
    },

    scrollTo(startMs) {
      const width = windowMs();
      viewStartMs = Math.max(0, startMs);
      viewEndMs = viewStartMs + width;
      return emit();
    },

    scrollBy(deltaMs) {
      return this.scrollTo(viewStartMs + deltaMs);
    },

    fitToDuration(durationMs, viewportWidthPx = 1000) {
      const safeDuration = Math.max(1, durationMs);
      pixelsPerSecond = Math.min(
        MAX_PPS,
        Math.max(MIN_PPS, (viewportWidthPx / safeDuration) * 1000),
      );
      viewStartMs = 0;
      viewEndMs = safeDuration;
      return emit();
    },
  };
}
