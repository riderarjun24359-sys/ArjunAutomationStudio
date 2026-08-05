/**
 * Professional video scopes — waveform, vectorscope, histogram, RGB parade.
 */

export type ScopeKind = "waveform" | "vectorscope" | "histogram" | "rgb-parade";

export interface ScopeSample {
  readonly kind: ScopeKind;
  readonly frame: number;
  /** Normalized bins 0–1 length depends on kind */
  readonly bins: readonly number[];
  readonly peak: number;
  readonly capturedAt: Date;
}

export interface ScopeEngine {
  capture(kind: ScopeKind, frame: number, signal: readonly number[]): ScopeSample;
  latest(kind: ScopeKind): ScopeSample | undefined;
  list(kind?: ScopeKind): readonly ScopeSample[];
  clear(): void;
}

export function createScopeEngine(maxPerKind = 32): ScopeEngine {
  const byKind = new Map<ScopeKind, ScopeSample[]>();

  function push(sample: ScopeSample): void {
    const list = byKind.get(sample.kind) ?? [];
    list.push(sample);
    while (list.length > maxPerKind) list.shift();
    byKind.set(sample.kind, list);
  }

  return {
    capture(kind, frame, signal) {
      const bins = Object.freeze([...signal]);
      const peak = bins.reduce((m, v) => (v > m ? v : m), 0);
      const sample: ScopeSample = {
        kind,
        frame,
        bins,
        peak,
        capturedAt: new Date(),
      };
      push(sample);
      return sample;
    },
    latest(kind) {
      const list = byKind.get(kind);
      return list?.[list.length - 1];
    },
    list(kind) {
      if (kind) return Object.freeze([...(byKind.get(kind) ?? [])]);
      return Object.freeze([...byKind.values()].flat());
    },
    clear() {
      byKind.clear();
    },
  };
}
