import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export type AlignMode =
  | "left"
  | "center"
  | "right"
  | "top"
  | "middle"
  | "bottom";

export interface AlignmentService {
  align(nodeIds: readonly string[], mode: AlignMode): readonly DesignNode[];
}

export function createAlignmentService(deps: {
  document: DesignDocument;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): AlignmentService {
  const { document, undoRedo, markDirty } = deps;

  return {
    align(nodeIds, mode) {
      const nodes = nodeIds
        .map((id) => document.getNode(id))
        .filter((n): n is DesignNode => Boolean(n));
      if (nodes.length < 2) {
        return Object.freeze(nodes);
      }
      const minX = Math.min(...nodes.map((n) => n.x));
      const maxX = Math.max(...nodes.map((n) => n.x + n.width));
      const minY = Math.min(...nodes.map((n) => n.y));
      const maxY = Math.max(...nodes.map((n) => n.y + n.height));
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;

      const prev = nodes.map((n) => ({ id: n.id, x: n.x, y: n.y }));
      const updated: DesignNode[] = [];
      for (const n of nodes) {
        let x = n.x;
        let y = n.y;
        switch (mode) {
          case "left":
            x = minX;
            break;
          case "center":
            x = midX - n.width / 2;
            break;
          case "right":
            x = maxX - n.width;
            break;
          case "top":
            y = minY;
            break;
          case "middle":
            y = midY - n.height / 2;
            break;
          case "bottom":
            y = maxY - n.height;
            break;
        }
        updated.push(document.updateNode(n.id, { x, y }));
      }
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-align-${mode}-${Date.now()}`,
        label: `Align ${mode}`,
        execute: () => {
          for (const n of updated) {
            document.updateNode(n.id, { x: n.x, y: n.y });
          }
          markDirty();
        },
        undo: () => {
          for (const p of prev) {
            document.updateNode(p.id, { x: p.x, y: p.y });
          }
          markDirty();
        },
      });
      return Object.freeze(updated);
    },
  };
}
