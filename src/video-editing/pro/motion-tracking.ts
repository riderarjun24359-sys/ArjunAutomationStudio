/**
 * Motion tracking — point tracks with solve status (headless model).
 */

export type TrackSolveStatus = "pending" | "tracking" | "solved" | "failed";

export interface TrackPoint {
  readonly frame: number;
  readonly x: number;
  readonly y: number;
  readonly confidence: number;
}

export interface MotionTrack {
  readonly id: string;
  readonly name: string;
  readonly clipId: string;
  readonly status: TrackSolveStatus;
  readonly points: readonly TrackPoint[];
}

export interface MotionTrackingService {
  createTrack(input: { id?: string; name: string; clipId: string }): MotionTrack;
  addPoint(trackId: string, point: TrackPoint): MotionTrack;
  setStatus(trackId: string, status: TrackSolveStatus): MotionTrack;
  /** Linear interpolate position at frame from surrounding points */
  sample(trackId: string, frame: number): TrackPoint | undefined;
  get(id: string): MotionTrack | undefined;
  list(clipId?: string): readonly MotionTrack[];
  clear(): void;
}

let seq = 0;

export function createMotionTrackingService(): MotionTrackingService {
  const tracks = new Map<string, MotionTrack>();

  function require(id: string): MotionTrack {
    const t = tracks.get(id);
    if (!t) throw new Error(`Unknown motion track: ${id}`);
    return t;
  }

  return {
    createTrack(input) {
      const id = input.id ?? `mtrack-${++seq}`;
      const track: MotionTrack = {
        id,
        name: input.name,
        clipId: input.clipId,
        status: "pending",
        points: [],
      };
      tracks.set(id, track);
      return track;
    },
    addPoint(trackId, point) {
      const cur = require(trackId);
      const points = [
        ...cur.points.filter((p) => p.frame !== point.frame),
        point,
      ].sort((a, b) => a.frame - b.frame);
      const next = { ...cur, points: Object.freeze(points), status: "tracking" as const };
      tracks.set(trackId, next);
      return next;
    },
    setStatus(trackId, status) {
      const cur = require(trackId);
      const next = { ...cur, status };
      tracks.set(trackId, next);
      return next;
    },
    sample(trackId, frame) {
      const track = require(trackId);
      const pts = track.points;
      if (pts.length === 0) return undefined;
      if (frame <= pts[0]!.frame) return pts[0];
      const last = pts[pts.length - 1]!;
      if (frame >= last.frame) return last;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        if (frame >= a.frame && frame <= b.frame) {
          const t = (frame - a.frame) / (b.frame - a.frame || 1);
          return {
            frame,
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            confidence: Math.min(a.confidence, b.confidence),
          };
        }
      }
      return last;
    },
    get(id) {
      return tracks.get(id);
    },
    list(clipId) {
      const list = clipId
        ? [...tracks.values()].filter((t) => t.clipId === clipId)
        : [...tracks.values()];
      return Object.freeze(list);
    },
    clear() {
      tracks.clear();
    },
  };
}
