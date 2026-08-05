import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import type { TrackManager } from "../track-manager/track-manager.js";

export interface VisibleClipQuery {
  readonly viewStartMs: number;
  readonly viewEndMs: number;
  readonly includeHiddenTracks?: boolean;
  /** Optional cap for windowed queries on huge timelines */
  readonly limit?: number;
  readonly offset?: number;
}

export interface WindowedClipPage {
  readonly clips: readonly TimelineClip[];
  readonly totalMatching: number;
  readonly offset: number;
  readonly limit: number;
  readonly hasMore: boolean;
}

/**
 * Timeline hot-path optimizer — viewport culling + indexed binary-search lookups.
 * Tuned for large projects (10k+ clips): O(log n + k) range scans per track.
 */
export interface TimelineOptimizer {
  /** Clips intersecting the viewport (skips hidden tracks by default). */
  visibleClips(query: VisibleClipQuery): readonly TimelineClip[];
  /** Windowed / paged visible-clip query for large timelines. */
  queryWindow(query: VisibleClipQuery): WindowedClipPage;
  /** Build/refresh per-track sorted index for faster range queries. */
  rebuildIndex(): number;
  /** Invalidate index after edits (lazy rebuild on next query). */
  invalidate(): void;
  indexSize(): number;
  /** Clip count across indexed tracks. */
  clipCount(): number;
  /** Binary-search lower bound into a track's sorted startMs index. */
  lowerBound(trackId: string, timeMs: number): number;
  /** Estimate memory strategy summary for diagnostics. */
  memoryStrategy(): Readonly<{
    clipIndexCached: boolean;
    preferProxyPreview: boolean;
    maxCachedWaveforms: number;
    notes: readonly string[];
  }>;
}

function clipEndMs(clip: TimelineClip): number {
  return clip.startMs + (clip.outPointMs - clip.inPointMs);
}

/** First index whose startMs >= timeMs (or could still overlap if previous ends later). */
function lowerBoundByStart(clips: readonly TimelineClip[], timeMs: number): number {
  let lo = 0;
  let hi = clips.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (clips[mid]!.startMs < timeMs) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Find first candidate that might intersect [viewStart, viewEnd].
 * Walk back from lowerBound(viewStart) while previous clips may still overlap.
 */
function rangeStartIndex(
  clips: readonly TimelineClip[],
  viewStartMs: number,
): number {
  let i = lowerBoundByStart(clips, viewStartMs);
  while (i > 0 && clipEndMs(clips[i - 1]!) >= viewStartMs) {
    i -= 1;
  }
  return i;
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
  let dirty = true;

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
    dirty = false;
    return count;
  }

  function ensureIndex(): void {
    if (dirty || index.size === 0) {
      rebuild();
    }
  }

  function collectVisible(query: VisibleClipQuery): TimelineClip[] {
    ensureIndex();
    const out: TimelineClip[] = [];
    for (const track of tracks.list()) {
      if (!query.includeHiddenTracks && track.flags.hidden) {
        continue;
      }
      const clips = index.get(track.id) ?? [];
      const start = rangeStartIndex(clips, query.viewStartMs);
      for (let i = start; i < clips.length; i += 1) {
        const clip = clips[i]!;
        if (clip.startMs > query.viewEndMs) {
          break;
        }
        if (clipEndMs(clip) >= query.viewStartMs) {
          out.push(clip);
        }
      }
    }
    return out;
  }

  return {
    rebuildIndex() {
      return rebuild();
    },

    invalidate() {
      dirty = true;
    },

    indexSize() {
      ensureIndex();
      let n = 0;
      for (const clips of index.values()) {
        n += clips.length;
      }
      return n;
    },

    clipCount() {
      return this.indexSize();
    },

    lowerBound(trackId, timeMs) {
      ensureIndex();
      const clips = index.get(trackId) ?? [];
      return lowerBoundByStart(clips, timeMs);
    },

    visibleClips(query) {
      const all = collectVisible(query);
      const offset = query.offset ?? 0;
      const limit = query.limit;
      if (limit === undefined) {
        return Object.freeze(all);
      }
      return Object.freeze(all.slice(offset, offset + limit));
    },

    queryWindow(query) {
      const all = collectVisible(query);
      const offset = Math.max(0, query.offset ?? 0);
      const limit = Math.max(0, query.limit ?? all.length);
      const page = all.slice(offset, offset + limit);
      return Object.freeze({
        clips: Object.freeze(page),
        totalMatching: all.length,
        offset,
        limit,
        hasMore: offset + page.length < all.length,
      });
    },

    memoryStrategy() {
      return Object.freeze({
        clipIndexCached: true,
        preferProxyPreview: true,
        maxCachedWaveforms: 64,
        notes: Object.freeze([
          "Cull clips outside viewport before paint (binary-search range)",
          "Prefer proxy media ids for preview scrubbing",
          "Use queryWindow for paged large-timeline queries",
          "Waveform peaks are stub arrays — bound cache size",
          "Recovery snapshots share timeline document snapshots",
          "Undo stack stores timeline snapshots; clear on session close",
          "Invalidate index after bulk edits; rebuild lazily",
        ]),
      });
    },
  };
}
