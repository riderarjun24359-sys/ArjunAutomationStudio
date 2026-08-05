import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TrackFolder } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/**
 * Track folders — organizational grouping of tracks (not nested timelines).
 */
export interface TrackFolderManager {
  create(input: {
    id: string;
    name: string;
    trackIds?: readonly string[];
    color?: string;
  }): TrackFolder;
  remove(folderId: string): TrackFolder;
  rename(folderId: string, name: string): TrackFolder;
  setCollapsed(folderId: string, collapsed: boolean): TrackFolder;
  addTracks(folderId: string, trackIds: readonly string[]): TrackFolder;
  removeTracks(folderId: string, trackIds: readonly string[]): TrackFolder;
  get(folderId: string): TrackFolder | undefined;
  list(): readonly TrackFolder[];
  folderOf(trackId: string): TrackFolder | undefined;
  exportState(): readonly TrackFolder[];
  importState(folders: readonly TrackFolder[]): void;
}

export function createTrackFolderManager(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): TrackFolderManager {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const folders = new Map<string, TrackFolder>();

  function freezeFolder(f: TrackFolder): TrackFolder {
    return Object.freeze({
      id: f.id,
      name: f.name,
      trackIds: Object.freeze([...f.trackIds]),
      collapsed: f.collapsed,
      ...(f.color !== undefined ? { color: f.color } : {}),
    });
  }

  function emitChanged(): void {
    events.publish("video-editing.track-folders.changed", {
      sessionId: sessionId(),
      folderIds: [...folders.keys()],
    });
  }

  function pushUndo(
    id: string,
    label: string,
    before: readonly TrackFolder[],
    after: readonly TrackFolder[],
  ): void {
    undoRedo.pushApplied({
      id,
      label,
      execute: () => {
        folders.clear();
        for (const f of after) {
          folders.set(f.id, freezeFolder(f));
        }
        markDirty();
        emitChanged();
      },
      undo: () => {
        folders.clear();
        for (const f of before) {
          folders.set(f.id, freezeFolder(f));
        }
        markDirty();
        emitChanged();
      },
    });
  }

  return {
    create(input) {
      if (folders.has(input.id)) {
        throw new Error(`Track folder already exists: ${input.id}`);
      }
      const before = this.exportState();
      const folder = freezeFolder({
        id: input.id,
        name: input.name,
        trackIds: input.trackIds ?? [],
        collapsed: false,
        ...(input.color !== undefined ? { color: input.color } : {}),
      });
      folders.set(folder.id, folder);
      markDirty();
      emitChanged();
      pushUndo(
        `cmd-folder-create-${input.id}`,
        `Create folder ${input.name}`,
        before,
        this.exportState(),
      );
      return folder;
    },

    remove(folderId) {
      const existing = folders.get(folderId);
      if (!existing) {
        throw new Error(`Track folder not found: ${folderId}`);
      }
      const before = this.exportState();
      folders.delete(folderId);
      markDirty();
      emitChanged();
      pushUndo(
        `cmd-folder-remove-${folderId}`,
        `Remove folder ${folderId}`,
        before,
        this.exportState(),
      );
      return existing;
    },

    rename(folderId, name) {
      const existing = folders.get(folderId);
      if (!existing) {
        throw new Error(`Track folder not found: ${folderId}`);
      }
      const before = this.exportState();
      const next = freezeFolder({ ...existing, name });
      folders.set(folderId, next);
      markDirty();
      emitChanged();
      pushUndo(
        `cmd-folder-rename-${folderId}`,
        `Rename folder ${folderId}`,
        before,
        this.exportState(),
      );
      return next;
    },

    setCollapsed(folderId, collapsed) {
      const existing = folders.get(folderId);
      if (!existing) {
        throw new Error(`Track folder not found: ${folderId}`);
      }
      const next = freezeFolder({ ...existing, collapsed });
      folders.set(folderId, next);
      emitChanged();
      return next;
    },

    addTracks(folderId, trackIds) {
      const existing = folders.get(folderId);
      if (!existing) {
        throw new Error(`Track folder not found: ${folderId}`);
      }
      const before = this.exportState();
      const set = new Set(existing.trackIds);
      for (const id of trackIds) {
        set.add(id);
      }
      const next = freezeFolder({ ...existing, trackIds: [...set] });
      folders.set(folderId, next);
      markDirty();
      emitChanged();
      pushUndo(
        `cmd-folder-add-tracks-${folderId}`,
        `Add tracks to ${folderId}`,
        before,
        this.exportState(),
      );
      return next;
    },

    removeTracks(folderId, trackIds) {
      const existing = folders.get(folderId);
      if (!existing) {
        throw new Error(`Track folder not found: ${folderId}`);
      }
      const before = this.exportState();
      const remove = new Set(trackIds);
      const next = freezeFolder({
        ...existing,
        trackIds: existing.trackIds.filter((id) => !remove.has(id)),
      });
      folders.set(folderId, next);
      markDirty();
      emitChanged();
      pushUndo(
        `cmd-folder-remove-tracks-${folderId}`,
        `Remove tracks from ${folderId}`,
        before,
        this.exportState(),
      );
      return next;
    },

    get(folderId) {
      return folders.get(folderId);
    },

    list() {
      return Object.freeze([...folders.values()]);
    },

    folderOf(trackId) {
      for (const f of folders.values()) {
        if (f.trackIds.includes(trackId)) {
          return f;
        }
      }
      return undefined;
    },

    exportState() {
      return Object.freeze([...folders.values()].map((f) => freezeFolder(f)));
    },

    importState(next) {
      folders.clear();
      for (const f of next) {
        folders.set(f.id, freezeFolder(f));
      }
      emitChanged();
    },
  };
}
