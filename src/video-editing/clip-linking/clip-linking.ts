import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface ClipLinkGroup {
  readonly id: string;
  readonly clipIds: readonly string[];
}

/**
 * Clip linking — move/select linked clips as a group.
 */
export interface ClipLinkingService {
  link(clipIds: readonly string[], groupId?: string): ClipLinkGroup;
  unlink(clipIds: readonly string[]): readonly string[];
  unlinkGroup(groupId: string): ClipLinkGroup | undefined;
  getGroup(clipId: string): ClipLinkGroup | undefined;
  listGroups(): readonly ClipLinkGroup[];
  linkedWith(clipId: string): readonly string[];
  exportState(): readonly ClipLinkGroup[];
  importState(groups: readonly ClipLinkGroup[]): void;
}

export function createClipLinkingService(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): ClipLinkingService {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const groups = new Map<string, ClipLinkGroup>();
  const clipToGroup = new Map<string, string>();
  let seq = 0;

  function freeze(g: ClipLinkGroup): ClipLinkGroup {
    return Object.freeze({
      id: g.id,
      clipIds: Object.freeze([...g.clipIds]),
    });
  }

  function rebuildIndex(): void {
    clipToGroup.clear();
    for (const g of groups.values()) {
      for (const id of g.clipIds) {
        clipToGroup.set(id, g.id);
      }
    }
  }

  function emit(): void {
    events.publish("video-editing.clip-links.changed", {
      sessionId: sessionId(),
      groupIds: [...groups.keys()],
    });
  }

  function pushUndo(
    id: string,
    label: string,
    before: readonly ClipLinkGroup[],
    after: readonly ClipLinkGroup[],
  ): void {
    undoRedo.pushApplied({
      id,
      label,
      execute: () => {
        groups.clear();
        for (const g of after) {
          groups.set(g.id, freeze(g));
        }
        rebuildIndex();
        markDirty();
        emit();
      },
      undo: () => {
        groups.clear();
        for (const g of before) {
          groups.set(g.id, freeze(g));
        }
        rebuildIndex();
        markDirty();
        emit();
      },
    });
  }

  return {
    link(clipIds, groupId) {
      const unique = [...new Set(clipIds)];
      if (unique.length < 2) {
        throw new Error("Linking requires at least two clips");
      }
      const before = this.exportState();
      // Remove from existing groups
      for (const id of unique) {
        const gid = clipToGroup.get(id);
        if (gid) {
          const g = groups.get(gid);
          if (g) {
            const remaining = g.clipIds.filter((c) => c !== id);
            if (remaining.length < 2) {
              groups.delete(gid);
            } else {
              groups.set(gid, freeze({ id: gid, clipIds: remaining }));
            }
          }
        }
      }
      const id = groupId ?? `link-${++seq}`;
      const group = freeze({ id, clipIds: unique });
      groups.set(id, group);
      rebuildIndex();
      markDirty();
      emit();
      pushUndo(
        `cmd-link-${id}`,
        `Link ${unique.length} clips`,
        before,
        this.exportState(),
      );
      return group;
    },

    unlink(clipIds) {
      const before = this.exportState();
      const removed: string[] = [];
      for (const id of clipIds) {
        const gid = clipToGroup.get(id);
        if (!gid) {
          continue;
        }
        const g = groups.get(gid);
        if (!g) {
          continue;
        }
        removed.push(id);
        const remaining = g.clipIds.filter((c) => c !== id);
        if (remaining.length < 2) {
          groups.delete(gid);
        } else {
          groups.set(gid, freeze({ id: gid, clipIds: remaining }));
        }
      }
      rebuildIndex();
      markDirty();
      emit();
      pushUndo(
        `cmd-unlink-${Date.now()}`,
        `Unlink ${removed.length} clips`,
        before,
        this.exportState(),
      );
      return Object.freeze(removed);
    },

    unlinkGroup(groupId) {
      const g = groups.get(groupId);
      if (!g) {
        return undefined;
      }
      const before = this.exportState();
      groups.delete(groupId);
      rebuildIndex();
      markDirty();
      emit();
      pushUndo(
        `cmd-unlink-group-${groupId}`,
        `Unlink group ${groupId}`,
        before,
        this.exportState(),
      );
      return g;
    },

    getGroup(clipId) {
      const gid = clipToGroup.get(clipId);
      return gid ? groups.get(gid) : undefined;
    },

    listGroups() {
      return Object.freeze([...groups.values()]);
    },

    linkedWith(clipId) {
      const g = this.getGroup(clipId);
      if (!g) {
        return Object.freeze([]);
      }
      return Object.freeze(g.clipIds.filter((id) => id !== clipId));
    },

    exportState() {
      return Object.freeze([...groups.values()].map((g) => freeze(g)));
    },

    importState(next) {
      groups.clear();
      for (const g of next) {
        groups.set(g.id, freeze(g));
      }
      rebuildIndex();
      emit();
    },
  };
}
