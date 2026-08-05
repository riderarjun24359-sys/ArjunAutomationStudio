import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode, Vec2 } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/** Freehand path builder — stores sampled polyline points (vector, not raster). */
export interface PencilTool {
  begin(pathId: string, start: Vec2): DesignNode;
  strokeTo(pathId: string, point: Vec2): DesignNode;
  end(pathId: string): DesignNode;
}

export function createPencilTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): PencilTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  function bounds(points: readonly Vec2[]): {
    x: number;
    y: number;
    width: number;
    height: number;
  } {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      x: minX,
      y: minY,
      width: Math.max(...xs) - minX,
      height: Math.max(...ys) - minY,
    };
  }

  return {
    begin(pathId, start) {
      const node = document.addNode({
        id: pathId,
        kind: "path",
        name: "Pencil Stroke",
        x: start.x,
        y: start.y,
        width: 0,
        height: 0,
        points: [{ x: start.x, y: start.y }],
        closed: false,
        stroke: { color: { r: 0.1, g: 0.1, b: 0.1, a: 1 }, width: 1.5 },
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-pencil-${pathId}`,
        label: "Pencil stroke",
        execute: () => undefined,
        undo: () => {
          if (document.getNode(pathId)) {
            document.removeNode(pathId);
          }
          markDirty();
        },
      });
      events.publish("design-editing.pencil.begin", {
        sessionId: sessionId(),
        nodeId: pathId,
      });
      return node;
    },

    strokeTo(pathId, point) {
      const prev = document.getNode(pathId);
      if (!prev) {
        throw new Error(`Pencil path not found: ${pathId}`);
      }
      const points = [...(prev.points ?? []), { x: point.x, y: point.y }];
      const b = bounds(points);
      return document.updateNode(pathId, { points, ...b });
    },

    end(pathId) {
      const node = document.getNode(pathId);
      if (!node) {
        throw new Error(`Pencil path not found: ${pathId}`);
      }
      markDirty();
      events.publish("design-editing.pencil.ended", {
        sessionId: sessionId(),
        nodeId: pathId,
        pointCount: node.points?.length ?? 0,
      });
      return node;
    },
  };
}
