/**
 * Keyframe editor — property curves with easing for clip animation.
 */

export type KeyframeEasing = "linear" | "ease-in" | "ease-out" | "ease-in-out" | "hold";

export interface Keyframe {
  readonly id: string;
  readonly frame: number;
  readonly value: number;
  readonly easing: KeyframeEasing;
}

export interface KeyframeTrack {
  readonly id: string;
  readonly clipId: string;
  readonly property: string;
  readonly keys: readonly Keyframe[];
}

export interface KeyframeEditor {
  ensureTrack(clipId: string, property: string): KeyframeTrack;
  addKey(
    trackId: string,
    input: { frame: number; value: number; easing?: KeyframeEasing },
  ): Keyframe;
  removeKey(trackId: string, keyId: string): boolean;
  sample(trackId: string, frame: number): number | undefined;
  getTrack(id: string): KeyframeTrack | undefined;
  listTracks(clipId?: string): readonly KeyframeTrack[];
  clear(): void;
}

let tSeq = 0;
let kSeq = 0;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function ease(t: number, easing: KeyframeEasing): number {
  switch (easing) {
    case "hold":
      return 0;
    case "ease-in":
      return t * t;
    case "ease-out":
      return 1 - (1 - t) * (1 - t);
    case "ease-in-out":
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    default:
      return t;
  }
}

export function createKeyframeEditor(): KeyframeEditor {
  const tracks = new Map<string, KeyframeTrack>();

  function require(id: string): KeyframeTrack {
    const t = tracks.get(id);
    if (!t) throw new Error(`Unknown keyframe track: ${id}`);
    return t;
  }

  return {
    ensureTrack(clipId, property) {
      const existing = [...tracks.values()].find(
        (t) => t.clipId === clipId && t.property === property,
      );
      if (existing) return existing;
      const id = `kf-track-${++tSeq}`;
      const track: KeyframeTrack = { id, clipId, property, keys: [] };
      tracks.set(id, track);
      return track;
    },
    addKey(trackId, input) {
      const track = require(trackId);
      const key: Keyframe = {
        id: `kf-${++kSeq}`,
        frame: input.frame,
        value: input.value,
        easing: input.easing ?? "linear",
      };
      const keys = [...track.keys.filter((k) => k.frame !== input.frame), key].sort(
        (a, b) => a.frame - b.frame,
      );
      const next = { ...track, keys: Object.freeze(keys) };
      tracks.set(trackId, next);
      return key;
    },
    removeKey(trackId, keyId) {
      const track = require(trackId);
      const keys = track.keys.filter((k) => k.id !== keyId);
      if (keys.length === track.keys.length) return false;
      tracks.set(trackId, { ...track, keys: Object.freeze(keys) });
      return true;
    },
    sample(trackId, frame) {
      const track = require(trackId);
      const keys = track.keys;
      if (keys.length === 0) return undefined;
      if (frame <= keys[0]!.frame) return keys[0]!.value;
      const last = keys[keys.length - 1]!;
      if (frame >= last.frame) return last.value;
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i]!;
        const b = keys[i + 1]!;
        if (frame >= a.frame && frame <= b.frame) {
          if (a.easing === "hold") return a.value;
          const t = (frame - a.frame) / (b.frame - a.frame || 1);
          return lerp(a.value, b.value, ease(t, a.easing));
        }
      }
      return last.value;
    },
    getTrack(id) {
      return tracks.get(id);
    },
    listTracks(clipId) {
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
