import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { WaveformPeaks } from "../types.js";

/**
 * Logical waveform peaks — stub generator (no real DSP library).
 */
export interface WaveformService {
  generate(mediaId: string, durationMs: number): WaveformPeaks;
  get(mediaId: string): WaveformPeaks | undefined;
  list(): readonly WaveformPeaks[];
  clear(): void;
}

/** Deterministic pseudo-random peak from media id + index (stable across runs). */
function stubPeak(mediaId: string, index: number): number {
  let h = 2166136261;
  for (let i = 0; i < mediaId.length; i += 1) {
    h ^= mediaId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= index + 1;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  const unit = ((h >>> 0) % 1000) / 1000;
  return Math.round(unit * 1000) / 1000;
}

export function createWaveformService(deps: {
  events: EventBus;
  sessionId: () => string;
  peaksPerSecond?: number;
}): WaveformService {
  const { events, sessionId } = deps;
  const peaksPerSecond = deps.peaksPerSecond ?? 50;
  const cache = new Map<string, WaveformPeaks>();

  return {
    generate(mediaId, durationMs) {
      const count = Math.max(
        1,
        Math.ceil((Math.max(0, durationMs) / 1000) * peaksPerSecond),
      );
      const peaks = Object.freeze(
        Array.from({ length: count }, (_, i) => stubPeak(mediaId, i)),
      );
      const record: WaveformPeaks = Object.freeze({
        mediaId,
        sampleRateHz: 48_000,
        peaksPerSecond,
        peaks,
        generatedAt: new Date(),
      });
      cache.set(mediaId, record);
      events.publish("video-editing.waveform.generated", {
        sessionId: sessionId(),
        mediaId,
        peakCount: peaks.length,
      });
      return record;
    },

    get(mediaId) {
      return cache.get(mediaId);
    },

    list() {
      return Object.freeze([...cache.values()]);
    },

    clear() {
      cache.clear();
    },
  };
}
