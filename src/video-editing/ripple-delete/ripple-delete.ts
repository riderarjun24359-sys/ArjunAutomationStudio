import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface RippleDeleteTool {
  rippleDelete(clipIds: readonly string[]): readonly string[];
}

export function createRippleDeleteTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): RippleDeleteTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  return {
    rippleDelete(clipIds) {
      if (clipIds.length === 0) {
        return Object.freeze([]);
      }
      const unique = [...new Set(clipIds)];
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

      // Group deletions by track so ripple closes gaps per track
      const byTrack = new Map<string, string[]>();
      for (const id of unique) {
        const clip = timeline.getClip(id)!;
        const list = byTrack.get(clip.trackId) ?? [];
        list.push(id);
        byTrack.set(clip.trackId, list);
      }

      for (const [trackId, ids] of byTrack) {
        const toRemove = new Set(ids);
        const remaining = timeline
          .listClips(trackId)
          .filter((c) => !toRemove.has(c.id));
        const removed = ids
          .map((id) => timeline.getClip(id)!)
          .sort((a, b) => a.startMs - b.startMs);

        for (const id of ids) {
          timeline.removeClip(id);
        }

        // Close gaps: shift later clips left by total removed duration overlapping before them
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
      });
      return Object.freeze(unique);
    },
  };
}
