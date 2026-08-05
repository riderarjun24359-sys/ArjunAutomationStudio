import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { ColorRGBA, DesignNode, Vec2 } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/** Brush as variable-width path builder (vector stroke metadata). */
export interface BrushTool {
  begin(
    pathId: string,
    start: Vec2,
    options?: { size?: number; color?: ColorRGBA },
  ): DesignNode;
  strokeTo(pathId: string, point: Vec2, pressure?: number): DesignNode;
  end(pathId: string): DesignNode;
}

export function createBrushTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): BrushTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;
  const sizes = new Map<string, number>();

  return {
    begin(pathId, start, options) {
      const size = options?.size ?? 8;
      const color = options?.color ?? { r: 0.15, g: 0.15, b: 0.2, a: 1 };
      sizes.set(pathId, size);
      const node = document.addNode({
        id: pathId,
        kind: "path",
        name: "Brush Stroke",
        x: start.x,
        y: start.y,
        width: 0,
        height: 0,
        points: [{ x: start.x, y: start.y }],
        closed: false,
        stroke: { color, width: size },
        opacity: 0.95,
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-brush-${pathId}`,
        label: "Brush stroke",
        execute: () => undefined,
        undo: () => {
          if (document.getNode(pathId)) {
            document.removeNode(pathId);
          }
          markDirty();
        },
      });
      events.publish("design-editing.brush.begin", {
        sessionId: sessionId(),
        nodeId: pathId,
        size,
      });
      return node;
    },

    strokeTo(pathId, point, pressure = 1) {
      const prev = document.getNode(pathId);
      if (!prev) {
        throw new Error(`Brush path not found: ${pathId}`);
      }
      const base = sizes.get(pathId) ?? prev.stroke?.width ?? 8;
      const points = [...(prev.points ?? []), { x: point.x, y: point.y }];
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      return document.updateNode(pathId, {
        points,
        x: minX,
        y: minY,
        width: Math.max(...xs) - minX,
        height: Math.max(...ys) - minY,
        stroke: {
          color: prev.stroke?.color ?? { r: 0, g: 0, b: 0, a: 1 },
          width: Math.max(0.5, base * Math.min(1.5, Math.max(0.2, pressure))),
        },
      });
    },

    end(pathId) {
      const node = document.getNode(pathId);
      if (!node) {
        throw new Error(`Brush path not found: ${pathId}`);
      }
      markDirty();
      events.publish("design-editing.brush.ended", {
        sessionId: sessionId(),
        nodeId: pathId,
      });
      return node;
    },
  };
}
