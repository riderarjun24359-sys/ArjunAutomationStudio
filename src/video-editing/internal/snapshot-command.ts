import type {
  TimelineDataModel,
  TimelineDocumentSnapshot,
} from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TrackFlags } from "../types.js";
import type { EditCommand } from "../undo-redo/undo-redo.js";

export function snapshotCommand(args: {
  id: string;
  label: string;
  timeline: TimelineDataModel;
  before: TimelineDocumentSnapshot;
  after: TimelineDocumentSnapshot;
  flagsBefore: ReadonlyMap<string, TrackFlags>;
  flagsAfter: ReadonlyMap<string, TrackFlags>;
  restoreFlags: (flags: ReadonlyMap<string, TrackFlags>) => void;
  markDirty: () => void;
}): EditCommand {
  const {
    id,
    label,
    timeline,
    before,
    after,
    flagsBefore,
    flagsAfter,
    restoreFlags,
    markDirty,
  } = args;

  return {
    id,
    label,
    execute: () => {
      timeline.importSnapshot(after);
      restoreFlags(flagsAfter);
      markDirty();
    },
    undo: () => {
      timeline.importSnapshot(before);
      restoreFlags(flagsBefore);
      markDirty();
    },
  };
}
