import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import type { TrackManager } from "../track-manager/track-manager.js";

export interface VisibleClipQuery {
  readonly viewStartMs: number;
  readonly viewEndMs: number;
  readonly includeHiddenTracks?: boolean;
}

/**
 * Timeline hot-path optimizer — viewport culling + indexed lookups.
 */
export interface TimelineOptimizer {
  /** Clips intersecting the viewport (skips hidden tracks by default). */
  visibleClips(query: VisibleClipQuery): readonly TimelineClip[];
  /** Build/refresh per-track sorted index for faster range queries. */
  rebuildIndex(): number;
  indexSize(): number;
  /** Estimate memory strategy summary for diagnostics. */
  memoryStrategy(): Readonly<{
    clipIndexCached: boolean;
    preferProxyPreview: boolean;
    maxCachedWaveforms: number;
    notes: readonly string[];
  }>;
}

export function createTimelineOptimizer(deps: {
  timeline: TimelineDataModel;
  timelineId: () => string;
  tracks: TrackManager;
}): TimelineOptimizer {
  const { timeline, tracks } = deps;
  void deps.timelineId;
  /** trackId -> clips sorted by startMs */
  const index = new Map<string, TimelineClip[]>();

  function rebuild(): number {
    index.clear();
    let count = 0;
    for (const track of tracks.list()) {
      const clips = [...timeline.listClips(track.id)].sort(
        (a, b) => a.startMs - b.startMs,
      );
      index.set(track.id, clips);
      count += clips.length;
    }
    return count;
  }

  return {
    rebuildIndex() {
      return rebuild();
    },

    indexSize() {
      let n = 0;
      for (const clips of index.values()) {
        n += clips.length;
      }
      return n;
    },

    visibleClips(query) {
      if (index.size === 0) {
        rebuild();
      }
      const out: TimelineClip[] = [];
      for (const track of tracks.list()) {
        if (!query.includeHiddenTracks && track.flags.hidden) {
          continue;
        }
        const clips = index.get(track.id) ?? timeline.listClips(track.id);
        for (const clip of clips) {
          const end = clip.startMs + (clip.outPointMs - clip.inPointMs);
          if (end < query.viewStartMs) {
            continue;
          }
          if (clip.startMs > query.viewEndMs) {
            // Sorted — can stop early
            break;
          }
          out.push(clip);
        }
      }
      return Object.freeze(out);
    },

    memoryStrategy() {
      return Object.freeze({
        clipIndexCached: true,
        preferProxyPreview: true,
        maxCachedWaveforms: 64,
        notes: Object.freeze([
          "Cull clips outside viewport before paint",
          "Prefer proxy media ids for preview scrubbing",
          "Waveform peaks are stub arrays — bound cache size",
          "Recovery snapshots share timeline document snapshots",
          "Undo stack stores timeline snapshots; clear on session close",
        ]),
      });
    },
  };
}
