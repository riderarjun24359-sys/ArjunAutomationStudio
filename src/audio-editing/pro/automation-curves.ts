/**
 * Automation curves — multi-parameter envelope beyond volume-only lanes.
 */

export type AutomationParam = "volume" | "pan" | "send" | "plugin";

export interface AutomationPoint {
  readonly id: string;
  readonly timeSec: number;
  readonly value: number;
}

export interface AutomationCurve {
  readonly id: string;
  readonly trackId: string;
  readonly param: AutomationParam;
  readonly targetId?: string;
  readonly points: readonly AutomationPoint[];
}

export interface AutomationCurvesService {
  ensureCurve(input: {
    trackId: string;
    param: AutomationParam;
    targetId?: string;
  }): AutomationCurve;
  addPoint(
    curveId: string,
    timeSec: number,
    value: number,
  ): AutomationCurve;
  sample(curveId: string, timeSec: number): number | undefined;
  list(trackId?: string): readonly AutomationCurve[];
  clear(): void;
}

let cSeq = 0;
let pSeq = 0;

export function createAutomationCurvesService(): AutomationCurvesService {
  const curves = new Map<string, AutomationCurve>();

  function require(id: string): AutomationCurve {
    const c = curves.get(id);
    if (!c) throw new Error(`Unknown automation curve: ${id}`);
    return c;
  }

  return {
    ensureCurve(input) {
      const existing = [...curves.values()].find(
        (c) =>
          c.trackId === input.trackId &&
          c.param === input.param &&
          c.targetId === input.targetId,
      );
      if (existing) return existing;
      const id = `acurve-${++cSeq}`;
      const curve: AutomationCurve = {
        id,
        trackId: input.trackId,
        param: input.param,
        ...(input.targetId !== undefined ? { targetId: input.targetId } : {}),
        points: [],
      };
      curves.set(id, curve);
      return curve;
    },
    addPoint(curveId, timeSec, value) {
      const cur = require(curveId);
      const point: AutomationPoint = {
        id: `apt-${++pSeq}`,
        timeSec,
        value,
      };
      const points = [
        ...cur.points.filter((p) => p.timeSec !== timeSec),
        point,
      ].sort((a, b) => a.timeSec - b.timeSec);
      const next = { ...cur, points: Object.freeze(points) };
      curves.set(curveId, next);
      return next;
    },
    sample(curveId, timeSec) {
      const curve = require(curveId);
      const pts = curve.points;
      if (pts.length === 0) return undefined;
      if (timeSec <= pts[0]!.timeSec) return pts[0]!.value;
      const last = pts[pts.length - 1]!;
      if (timeSec >= last.timeSec) return last.value;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        if (timeSec >= a.timeSec && timeSec <= b.timeSec) {
          const t =
            (timeSec - a.timeSec) / (b.timeSec - a.timeSec || 1);
          return a.value + (b.value - a.value) * t;
        }
      }
      return last.value;
    },
    list(trackId) {
      const list = trackId
        ? [...curves.values()].filter((c) => c.trackId === trackId)
        : [...curves.values()];
      return Object.freeze(list);
    },
    clear() {
      curves.clear();
    },
  };
}
