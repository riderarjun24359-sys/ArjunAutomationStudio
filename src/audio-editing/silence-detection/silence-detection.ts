import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SilenceRegion, WaveformPeaks } from "../types.js";

export interface SilenceDetectionOptions {
  /** Peak threshold below which a sample is silence (0..1). Default 0.02 */
  readonly threshold?: number;
  /** Minimum contiguous silent duration in ms. Default 200 */
  readonly minDurationMs?: number;
}

export interface SilenceDetectionService {
  /**
   * Detect silence regions from peak/waveform data (stub peaks OK).
   * Deterministic algorithm for tests — not ML.
   */
  detect(
    peaks: WaveformPeaks,
    options?: SilenceDetectionOptions,
  ): readonly SilenceRegion[];
  /** Convenience: synthesize stub peaks then detect */
  detectFromStub(
    mediaId: string,
    durationMs: number,
    pattern?: "speech" | "sparse" | "dense",
  ): readonly SilenceRegion[];
}

function synthesizePeaks(
  mediaId: string,
  durationMs: number,
  pattern: "speech" | "sparse" | "dense",
): WaveformPeaks {
  const samplesPerPeak = 20;
  const count = Math.max(1, Math.ceil(durationMs / samplesPerPeak));
  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    let v: number;
    if (pattern === "dense") {
      v = 0.4 + 0.2 * Math.sin(i * 0.7);
    } else if (pattern === "sparse") {
      v = i % 25 < 5 ? 0.5 : 0.005;
    } else {
      // speech-like: bursts with gaps
      const burst = Math.floor(i / 15) % 2 === 0;
      v = burst ? 0.35 + 0.15 * Math.abs(Math.sin(i)) : 0.008;
    }
    peaks.push(Math.max(0, Math.min(1, v)));
  }
  return Object.freeze({
    mediaId,
    peaks: Object.freeze(peaks),
    samplesPerPeak,
    durationMs,
  });
}

export function createSilenceDetectionService(deps: {
  events: EventBus;
  sessionId: () => string;
}): SilenceDetectionService {
  const { events, sessionId } = deps;

  function detect(
    peaks: WaveformPeaks,
    options?: SilenceDetectionOptions,
  ): readonly SilenceRegion[] {
    const threshold = options?.threshold ?? 0.02;
    const minDurationMs = options?.minDurationMs ?? 200;
    const regions: SilenceRegion[] = [];
    let silentStart: number | undefined;
    let peakMax = 0;

    for (let i = 0; i < peaks.peaks.length; i++) {
      const p = peaks.peaks[i] ?? 0;
      const timeMs = i * peaks.samplesPerPeak;
      if (p <= threshold) {
        if (silentStart === undefined) {
          silentStart = timeMs;
          peakMax = p;
        } else {
          peakMax = Math.max(peakMax, p);
        }
      } else if (silentStart !== undefined) {
        const endMs = timeMs;
        if (endMs - silentStart >= minDurationMs) {
          regions.push(
            Object.freeze({
              startMs: silentStart,
              endMs,
              peakMax,
            }),
          );
        }
        silentStart = undefined;
        peakMax = 0;
      }
    }
    if (silentStart !== undefined) {
      const endMs = peaks.durationMs;
      if (endMs - silentStart >= minDurationMs) {
        regions.push(
          Object.freeze({
            startMs: silentStart,
            endMs,
            peakMax,
          }),
        );
      }
    }

    const frozen = Object.freeze(regions);
    events.publish("audio-editing.silence.detected", {
      sessionId: sessionId(),
      mediaId: peaks.mediaId,
      regionCount: frozen.length,
    });
    return frozen;
  }

  return {
    detect,

    detectFromStub(mediaId, durationMs, pattern = "speech") {
      return detect(synthesizePeaks(mediaId, durationMs, pattern));
    },
  };
}
