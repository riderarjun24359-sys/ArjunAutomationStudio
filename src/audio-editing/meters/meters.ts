import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MasterBus } from "../master-bus/master-bus.js";
import type { MuteSoloService } from "../mute-solo/mute-solo.js";
import type { LoudnessReading, PeakMeterReading } from "../types.js";
import type { VolumeAutomationService } from "../volume-automation/volume-automation.js";

export interface PeakMeter {
  /** Deterministic peak from stub sample + track/master gain. */
  read(
    trackId: string,
    stubPeakLinear: number,
    atMs?: number,
  ): PeakMeterReading;
  readMaster(stubPeakLinear: number, atMs?: number): PeakMeterReading;
}

export interface LoudnessMeter {
  /**
   * Beta LUFS-like estimate from stub samples (not ITU-R BS.1770).
   * Documented as beta-estimate for Release 0.2.
   */
  read(stubSamples: readonly number[], atMs?: number): LoudnessReading;
}

function linearToDb(linear: number): number {
  if (linear <= 1e-9) {
    return -120;
  }
  return 20 * Math.log10(linear);
}

export function createPeakMeter(deps: {
  events: EventBus;
  sessionId: () => string;
  muteSolo: MuteSoloService;
  master: MasterBus;
  automation: VolumeAutomationService;
  getTrackVolumeDb: (trackId: string) => number;
}): PeakMeter {
  const {
    events,
    sessionId,
    muteSolo,
    master,
    automation,
    getTrackVolumeDb,
  } = deps;

  return {
    read(trackId, stubPeakLinear, atMs = 0) {
      let peak = Math.max(0, stubPeakLinear);
      if (muteSolo.isEffectivelyMuted(trackId)) {
        peak = 0;
      } else {
        const trackDb =
          getTrackVolumeDb(trackId) + automation.evaluateDb(trackId, atMs);
        peak *= Math.pow(10, trackDb / 20);
        peak = master.processPeak(peak);
      }
      const reading: PeakMeterReading = Object.freeze({
        trackId,
        peakLinear: peak,
        peakDb: linearToDb(peak),
        clipped: peak >= 1,
        atMs,
      });
      events.publish("audio-editing.meter.peak", {
        sessionId: sessionId(),
        trackId,
        peakDb: reading.peakDb,
      });
      return reading;
    },

    readMaster(stubPeakLinear, atMs = 0) {
      const peak = master.processPeak(Math.max(0, stubPeakLinear));
      return Object.freeze({
        trackId: "master",
        peakLinear: peak,
        peakDb: linearToDb(peak),
        clipped: peak >= 1,
        atMs,
      });
    },
  };
}

/**
 * Loudness meter — beta LUFS-like estimate from mean-square of stub samples.
 */
export function createLoudnessMeter(deps: {
  events: EventBus;
  sessionId: () => string;
}): LoudnessMeter {
  const { events, sessionId } = deps;

  return {
    read(stubSamples, atMs = 0) {
      if (stubSamples.length === 0) {
        return Object.freeze({
          integratedLufsEstimate: -70,
          shortTermLufsEstimate: -70,
          truePeakDbEstimate: -120,
          beta: true as const,
          atMs,
        });
      }
      let sumSq = 0;
      let peak = 0;
      for (const s of stubSamples) {
        const a = Math.abs(s);
        sumSq += a * a;
        peak = Math.max(peak, a);
      }
      const meanSq = sumSq / stubSamples.length;
      // Rough LUFS-like: -0.691 + 10*log10(meanSq) offset calibrated for stubs
      const integrated =
        meanSq <= 1e-12 ? -70 : -0.691 + 10 * Math.log10(meanSq);
      const shortWindow = stubSamples.slice(-Math.min(48, stubSamples.length));
      let shortSum = 0;
      for (const s of shortWindow) {
        shortSum += s * s;
      }
      const shortMean = shortSum / shortWindow.length;
      const shortTerm =
        shortMean <= 1e-12 ? -70 : -0.691 + 10 * Math.log10(shortMean);
      const reading: LoudnessReading = Object.freeze({
        integratedLufsEstimate: integrated,
        shortTermLufsEstimate: shortTerm,
        truePeakDbEstimate: linearToDb(peak),
        beta: true as const,
        atMs,
      });
      events.publish("audio-editing.meter.loudness", {
        sessionId: sessionId(),
        integratedLufsEstimate: reading.integratedLufsEstimate,
        beta: true,
      });
      return reading;
    },
  };
}
