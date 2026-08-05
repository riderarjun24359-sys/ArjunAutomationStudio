import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface GroupService {
  group(input: {
    groupId: string;
    nodeIds: readonly string[];
    name?: string;
  }): DesignNode;
  ungroup(groupId: string): readonly string[];
}

export function createGroupService(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): GroupService {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    group(input) {
      const nodes = input.nodeIds
        .map((id) => document.getNode(id))
        .filter((n): n is DesignNode => Boolean(n));
      if (nodes.length < 2) {
        throw new Error("Group requires at least two nodes");
      }
      const minX = Math.min(...nodes.map((n) => n.x));
      const minY = Math.min(...nodes.map((n) => n.y));
      const maxX = Math.max(...nodes.map((n) => n.x + n.width));
      const maxY = Math.max(...nodes.map((n) => n.y + n.height));
      const page = document.getPage(document.getActivePageId());
      const group = document.addNode({
        id: input.groupId,
        kind: "group",
        name: input.name ?? "Group",
        parentId: page?.rootLayerId ?? null,
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      });
      for (const n of nodes) {
        document.setParent(n.id, group.id);
      }
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-group-${group.id}`,
        label: "Group",
        execute: () => undefined,
        undo: () => {
          this.ungroup(group.id);
        },
      });
      events.publish("design-editing.group.created", {
        sessionId: sessionId(),
        groupId: group.id,
        childCount: nodes.length,
      });
      return document.getNode(group.id)!;
    },

    ungroup(groupId) {
      const group = document.getNode(groupId);
      if (!group || group.kind !== "group") {
        throw new Error(`Group not found: ${groupId}`);
      }
      if (group.parentId === null) {
        throw new Error("Cannot ungroup root");
      }
      const childIds = [...group.childIds];
      const parentId = group.parentId;
      for (const id of childIds) {
        document.setParent(id, parentId);
      }
      document.removeNode(groupId);
      markDirty();
      events.publish("design-editing.group.ungrouped", {
        sessionId: sessionId(),
        groupId,
        childIds: Object.freeze(childIds),
      });
      return Object.freeze(childIds);
    },
  };
}
