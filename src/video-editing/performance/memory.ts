/**
 * Memory optimization helpers / documentation surface for Sprint 19.
 */
export interface MemoryOptimizer {
  /** Soft limits used by caches (logical). */
  limits(): Readonly<{
    maxUndoSnapshots: number;
    maxRecoverySnapshots: number;
    maxWaveformEntries: number;
    maxCacheJobs: number;
  }>;
  /** Estimate approximate bytes for peak arrays (stub). */
  estimateWaveformBytes(peakCount: number): number;
  /** Trim advice for host layers. */
  trimAdvice(current: {
    undoDepth: number;
    recoveryCount: number;
    waveformCount: number;
  }): readonly string[];
}

export function createMemoryOptimizer(): MemoryOptimizer {
  const limits = Object.freeze({
    maxUndoSnapshots: 50,
    maxRecoverySnapshots: 20,
    maxWaveformEntries: 64,
    maxCacheJobs: 128,
  });

  return {
    limits() {
      return limits;
    },

    estimateWaveformBytes(peakCount) {
      // Each peak as f64 approx
      return peakCount * 8 + 64;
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
      if (advice.length === 0) {
        advice.push("Memory within recommended soft limits");
      }
      return Object.freeze(advice);
    },
  };
}
