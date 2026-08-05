import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode, PathPoint, Vec2 } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface PenTool {
  begin(pathId: string, start: Vec2): DesignNode;
  addPoint(pathId: string, point: PathPoint): DesignNode;
  close(pathId: string): DesignNode;
  getDraft(pathId: string): DesignNode | undefined;
}

export function createPenTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): PenTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    begin(pathId, start) {
      const node = document.addNode({
        id: pathId,
        kind: "path",
        name: "Pen Path",
        x: start.x,
        y: start.y,
        width: 0,
        height: 0,
        points: [{ x: start.x, y: start.y }],
        closed: false,
        stroke: { color: { r: 0, g: 0, b: 0, a: 1 }, width: 2 },
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-pen-${pathId}`,
        label: "Pen begin",
        execute: () => undefined,
        undo: () => {
          if (document.getNode(pathId)) {
            document.removeNode(pathId);
          }
          markDirty();
        },
      });
      events.publish("design-editing.pen.begin", {
        sessionId: sessionId(),
        nodeId: pathId,
      });
      return node;
    },

    addPoint(pathId, point) {
      const prev = document.getNode(pathId);
      if (!prev || prev.kind !== "path") {
        throw new Error(`Pen path not found: ${pathId}`);
      }
      const points = [...(prev.points ?? []), point];
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);
      return document.updateNode(pathId, {
        points,
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      });
    },

    close(pathId) {
      const node = document.updateNode(pathId, { closed: true });
      markDirty();
      events.publish("design-editing.pen.closed", {
        sessionId: sessionId(),
        nodeId: pathId,
      });
      return node;
    },

    getDraft(pathId) {
      return document.getNode(pathId);
    },
  };
}
