import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode, Vec2 } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/**
 * Eraser edits/removes path nodes — vector path editing, not pixel erase.
 */
export interface EraserTool {
  eraseNode(nodeId: string): void;
  erasePointsNear(
    pathId: string,
    point: Vec2,
    radius: number,
  ): DesignNode | undefined;
}

export function createEraserTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): EraserTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    eraseNode(nodeId) {
      const prev = document.getNode(nodeId);
      if (!prev) {
        throw new Error(`Node not found: ${nodeId}`);
      }
      document.removeNode(nodeId);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-erase-${nodeId}`,
        label: `Erase ${prev.name}`,
        execute: () => {
          if (document.getNode(nodeId)) {
            document.removeNode(nodeId);
          }
          markDirty();
        },
        undo: () => {
          if (!document.getNode(nodeId)) {
            document.addNode({
              id: prev.id,
              kind: prev.kind,
              name: prev.name,
              parentId: prev.parentId,
              x: prev.x,
              y: prev.y,
              width: prev.width,
              height: prev.height,
              ...(prev.fill !== undefined ? { fill: prev.fill } : {}),
              ...(prev.stroke !== undefined ? { stroke: prev.stroke } : {}),
              ...(prev.points !== undefined
                ? { points: prev.points, closed: prev.closed }
                : {}),
              ...(prev.text !== undefined ? { text: prev.text } : {}),
            });
          }
          markDirty();
        },
      });
      events.publish("design-editing.eraser.removed", {
        sessionId: sessionId(),
        nodeId,
      });
    },

    erasePointsNear(pathId, point, radius) {
      const prev = document.getNode(pathId);
      if (!prev?.points) {
        return undefined;
      }
      const r2 = radius * radius;
      const kept = prev.points.filter((p) => {
        const dx = p.x - point.x;
        const dy = p.y - point.y;
        return dx * dx + dy * dy > r2;
      });
      if (kept.length === 0) {
        this.eraseNode(pathId);
        return undefined;
      }
      if (kept.length === prev.points.length) {
        return prev;
      }
      const xs = kept.map((p) => p.x);
      const ys = kept.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const next = document.updateNode(pathId, {
        points: kept,
        x: minX,
        y: minY,
        width: Math.max(...xs) - minX,
        height: Math.max(...ys) - minY,
      });
      markDirty();
      return next;
    },
  };
}
