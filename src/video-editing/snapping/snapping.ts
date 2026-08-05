import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";

export interface SnapResult {
  readonly timeMs: number;
  readonly snapped: boolean;
  readonly targetKind?: "clip-edge" | "marker" | "ruler-tick" | "playhead";
  readonly targetId?: string;
}

/**
 * Timeline snapping — snap playhead/edits to clip edges, markers, ruler ticks.
 */
export interface SnappingService {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): boolean;
  getThresholdMs(): number;
  setThresholdMs(ms: number): number;
  snap(
    timeMs: number,
    options?: {
      excludeClipIds?: readonly string[];
      includePlayhead?: number;
      rulerIntervalMs?: number;
    },
  ): SnapResult;
}

export function createSnappingService(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
}): SnappingService {
  const { events, timeline, timelineId, sessionId } = deps;
  let enabled = true;
  let thresholdMs = 100;

  return {
    isEnabled() {
      return enabled;
    },

    setEnabled(next) {
      enabled = next;
      events.publish("video-editing.snapping.changed", {
        sessionId: sessionId(),
        enabled,
        thresholdMs,
      });
      return enabled;
    },

    getThresholdMs() {
      return thresholdMs;
    },

    setThresholdMs(ms) {
      if (ms < 0) {
        throw new Error("snap threshold must be >= 0");
      }
      thresholdMs = ms;
      return thresholdMs;
    },

    snap(timeMs, options) {
      if (!enabled) {
        return Object.freeze({ timeMs, snapped: false });
      }

      type Candidate = {
        timeMs: number;
        kind: NonNullable<SnapResult["targetKind"]>;
        id?: string;
      };
      const candidates: Candidate[] = [];
      const exclude = new Set(options?.excludeClipIds ?? []);

      for (const clip of timeline.listClipsForTimeline(timelineId())) {
        if (exclude.has(clip.id)) {
          continue;
        }
        const end = clip.startMs + (clip.outPointMs - clip.inPointMs);
        candidates.push({
          timeMs: clip.startMs,
          kind: "clip-edge",
          id: `${clip.id}:in`,
        });
        candidates.push({
          timeMs: end,
          kind: "clip-edge",
          id: `${clip.id}:out`,
        });
      }

      for (const marker of timeline.listMarkers(timelineId())) {
        candidates.push({
          timeMs: marker.timeMs,
          kind: "marker",
          id: marker.id,
        });
      }

      const interval = options?.rulerIntervalMs ?? 1000;
      if (interval > 0) {
        const nearest =
          Math.round(timeMs / interval) * interval;
        candidates.push({
          timeMs: Math.max(0, nearest),
          kind: "ruler-tick",
          id: `tick-${nearest}`,
        });
      }

      if (options?.includePlayhead !== undefined) {
        candidates.push({
          timeMs: options.includePlayhead,
          kind: "playhead",
          id: "playhead",
        });
      }

      let best: Candidate | undefined;
      let bestDist = Number.POSITIVE_INFINITY;
      for (const c of candidates) {
        const dist = Math.abs(c.timeMs - timeMs);
        if (dist <= thresholdMs && dist < bestDist) {
          best = c;
          bestDist = dist;
        }
      }

      if (!best || best.kind === undefined) {
        return Object.freeze({ timeMs, snapped: false }) satisfies SnapResult;
      }
      const result: SnapResult = {
        timeMs: best.timeMs,
        snapped: true,
        targetKind: best.kind,
        ...(best.id !== undefined ? { targetId: best.id } : {}),
      };
      return Object.freeze(result);
    },
  };
}
