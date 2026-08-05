/**
 * Memory optimization helpers for Release 0.1 — soft limits, pressure, trim advice.
 */

export type MemoryPressureLevel = "ok" | "elevated" | "critical";

export interface MemoryPressureReport {
  readonly level: MemoryPressureLevel;
  readonly score: number;
  readonly advice: readonly string[];
  readonly estimatedBytes: number;
}

export interface MemoryOptimizer {
  /** Soft limits used by caches (logical). */
  limits(): Readonly<{
    maxUndoSnapshots: number;
    maxRecoverySnapshots: number;
    maxWaveformEntries: number;
    maxCacheJobs: number;
    maxMediaCacheEntries: number;
    maxLogEntries: number;
  }>;
  /** Estimate approximate bytes for peak arrays (stub). */
  estimateWaveformBytes(peakCount: number): number;
  /** Estimate logical bytes for a clip index of given size. */
  estimateIndexBytes(clipCount: number): number;
  /** Trim advice for host layers. */
  trimAdvice(current: {
    undoDepth: number;
    recoveryCount: number;
    waveformCount: number;
    mediaCacheCount?: number;
  }): readonly string[];
  /** Aggregate pressure score for long editing sessions. */
  assessPressure(current: {
    undoDepth: number;
    recoveryCount: number;
    waveformCount: number;
    mediaCacheCount?: number;
    clipCount?: number;
  }): MemoryPressureReport;
  /** Apply soft eviction targets (returns recommended keep counts). */
  evictionTargets(): Readonly<{
    keepUndo: number;
    keepRecovery: number;
    keepWaveforms: number;
    keepMediaCache: number;
  }>;
}

export function createMemoryOptimizer(): MemoryOptimizer {
  const limits = Object.freeze({
    maxUndoSnapshots: 50,
    maxRecoverySnapshots: 20,
    maxWaveformEntries: 64,
    maxCacheJobs: 128,
    maxMediaCacheEntries: 256,
    maxLogEntries: 500,
  });

  return {
    limits() {
      return limits;
    },

    estimateWaveformBytes(peakCount) {
      return peakCount * 8 + 64;
    },

    estimateIndexBytes(clipCount) {
      // Rough: id + track + media refs + timing fields
      return clipCount * 128 + 256;
    },

    trimAdvice(current) {
      const advice: string[] = [];
      if (current.undoDepth > limits.maxUndoSnapshots) {
        advice.push("Trim undo stack beyond maxUndoSnapshots");
      }
      if (current.recoveryCount > limits.maxRecoverySnapshots) {
        advice.push("Drop oldest recovery checkpoints");
      }
      if (current.waveformCount > limits.maxWaveformEntries) {
        advice.push("Evict least-recently-used waveform peaks");
      }
      if (
        (current.mediaCacheCount ?? 0) > limits.maxMediaCacheEntries
      ) {
        advice.push("Evict least-recently-used media cache entries");
      }
      if (advice.length === 0) {
        advice.push("Memory within recommended soft limits");
      }
      return Object.freeze(advice);
    },

    assessPressure(current) {
      let score = 0;
      const ratios = [
        current.undoDepth / limits.maxUndoSnapshots,
        current.recoveryCount / limits.maxRecoverySnapshots,
        current.waveformCount / limits.maxWaveformEntries,
        (current.mediaCacheCount ?? 0) / limits.maxMediaCacheEntries,
      ];
      for (const r of ratios) {
        score += Math.min(1.5, Math.max(0, r));
      }
      if ((current.clipCount ?? 0) > 5_000) {
        score += 0.25;
      }
      if ((current.clipCount ?? 0) > 10_000) {
        score += 0.5;
      }
      const avg = score / (ratios.length + 0.5);
      const level: MemoryPressureLevel =
        avg >= 1.1 ? "critical" : avg >= 0.75 ? "elevated" : "ok";
      const estimatedBytes =
        this.estimateIndexBytes(current.clipCount ?? 0) +
        current.waveformCount * this.estimateWaveformBytes(256) +
        (current.mediaCacheCount ?? 0) * 512 +
        current.undoDepth * 4096 +
        current.recoveryCount * 4096;
      return Object.freeze({
        level,
        score: Number(avg.toFixed(3)),
        advice: this.trimAdvice(current),
        estimatedBytes,
      });
    },

    evictionTargets() {
      return Object.freeze({
        keepUndo: limits.maxUndoSnapshots,
        keepRecovery: limits.maxRecoverySnapshots,
        keepWaveforms: limits.maxWaveformEntries,
        keepMediaCache: limits.maxMediaCacheEntries,
      });
    },
  };
}
