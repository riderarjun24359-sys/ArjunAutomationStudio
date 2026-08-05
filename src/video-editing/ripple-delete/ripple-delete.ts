import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface RippleDeleteOptions {
  /** Also ripple-delete clips linked to the selection (Sprint 19). */
  readonly includeLinked?: boolean;
  /** When true, ripple across all tracks from earliest removed start (Sprint 19). */
  readonly crossTrack?: boolean;
}

export interface RippleDeleteTool {
  rippleDelete(
    clipIds: readonly string[],
    options?: RippleDeleteOptions,
  ): readonly string[];
  /** Ripple trim: shorten gap by shifting later clips left by deltaMs after time. */
  rippleTrim(
    trackId: string,
    afterTimeMs: number,
    deltaMs: number,
  ): number;
}

export function createRippleDeleteTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
  /** Optional resolver for linked clip expansion */
  resolveLinked?: (clipIds: readonly string[]) => readonly string[];
}): RippleDeleteTool {
  const {
    events,
    timeline,
    timelineId,
    sessionId,
    tracks,
    undoRedo,
    markDirty,
    resolveLinked,
  } = deps;

  function rippleTrack(
    trackId: string,
    unique: readonly string[],
  ): void {
    const toRemove = new Set(unique);
    const remaining = timeline
      .listClips(trackId)
      .filter((c) => !toRemove.has(c.id));
    const removed = unique
      .map((id) => timeline.getClip(id)!)
      .filter((c) => c.trackId === trackId)
      .sort((a, b) => a.startMs - b.startMs);

    for (const id of removed.map((c) => c.id)) {
      timeline.removeClip(id);
    }

    let shift = 0;
    const removedSorted = [...removed].sort((a, b) => a.startMs - b.startMs);
    const survivors = [...remaining].sort((a, b) => a.startMs - b.startMs);
    let ri = 0;
    for (const survivor of survivors) {
      while (
        ri < removedSorted.length &&
        removedSorted[ri]!.startMs < survivor.startMs
      ) {
        const r = removedSorted[ri]!;
        shift += r.outPointMs - r.inPointMs;
        ri += 1;
      }
      if (shift > 0) {
        timeline.updateClip(survivor.id, {
          startMs: Math.max(0, survivor.startMs - shift),
        });
      }
    }
  }

  return {
    rippleDelete(clipIds, options) {
      if (clipIds.length === 0) {
        return Object.freeze([]);
      }
      let unique = [...new Set(clipIds)];
      if (options?.includeLinked && resolveLinked) {
        unique = [...new Set([...unique, ...resolveLinked(unique)])];
      }

      for (const id of unique) {
        const clip = timeline.getClip(id);
        if (!clip) {
          throw new Error(`Clip not found: ${id}`);
        }
        if (tracks.isLocked(clip.trackId)) {
          throw new Error(`Track is locked: ${clip.trackId}`);
        }
      }

      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());

      if (options?.crossTrack) {
        const earliest = Math.min(
          ...unique.map((id) => timeline.getClip(id)!.startMs),
        );
        const totalRemoved = unique.reduce((sum, id) => {
          const c = timeline.getClip(id)!;
          return sum + (c.outPointMs - c.inPointMs);
        }, 0);
        for (const id of unique) {
          timeline.removeClip(id);
        }
        for (const track of tracks.list()) {
          if (track.flags.locked) {
            continue;
          }
          for (const clip of timeline.listClips(track.id)) {
            if (clip.startMs >= earliest) {
              timeline.updateClip(clip.id, {
                startMs: Math.max(0, clip.startMs - totalRemoved),
              });
            }
          }
        }
      } else {
        const byTrack = new Map<string, string[]>();
        for (const id of unique) {
          const clip = timeline.getClip(id)!;
          const list = byTrack.get(clip.trackId) ?? [];
          list.push(id);
          byTrack.set(clip.trackId, list);
        }
        for (const [trackId, ids] of byTrack) {
          rippleTrack(trackId, ids);
        }
      }

      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-ripple-${Date.now()}`,
          label: `Ripple delete ${unique.length} clip(s)`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );

      events.publish("video-editing.ripple-deleted", {
        sessionId: sessionId(),
        clipIds: unique,
        crossTrack: options?.crossTrack === true,
      });
      return Object.freeze(unique);
    },

    rippleTrim(trackId, afterTimeMs, deltaMs) {
      if (tracks.isLocked(trackId)) {
        throw new Error(`Track is locked: ${trackId}`);
      }
      if (deltaMs === 0) {
        return 0;
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      let moved = 0;
      for (const clip of timeline.listClips(trackId)) {
        if (clip.startMs >= afterTimeMs) {
          timeline.updateClip(clip.id, {
            startMs: Math.max(0, clip.startMs - deltaMs),
          });
          moved += 1;
        }
      }
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-ripple-trim-${Date.now()}`,
          label: `Ripple trim track ${trackId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      return moved;
    },
  };
}
