import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode, Fill, Stroke } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export type ShapeKind = "rect" | "ellipse" | "polygon" | "line";

export interface ShapesTool {
  create(input: {
    id: string;
    kind: ShapeKind;
    x: number;
    y: number;
    width: number;
    height: number;
    fill?: Fill;
    stroke?: Stroke;
    sides?: number;
  }): DesignNode;
}

const DEFAULT_FILL: Fill = {
  type: "solid",
  color: { r: 0.2, g: 0.45, b: 0.9, a: 1 },
};

const DEFAULT_STROKE: Stroke = {
  color: { r: 0, g: 0, b: 0, a: 1 },
  width: 1,
};

function polygonPoints(
  x: number,
  y: number,
  width: number,
  height: number,
  sides: number,
): { x: number; y: number }[] {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const rx = width / 2;
  const ry = height / 2;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
    pts.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
  }
  return pts;
}

export function createShapesTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): ShapesTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    create(input) {
      const fill = input.fill ?? DEFAULT_FILL;
      const stroke = input.stroke ?? DEFAULT_STROKE;
      let points:
        | { x: number; y: number }[]
        | undefined;
      if (input.kind === "polygon") {
        points = polygonPoints(
          input.x,
          input.y,
          input.width,
          input.height,
          input.sides ?? 6,
        );
      } else if (input.kind === "line") {
        points = [
          { x: input.x, y: input.y },
          { x: input.x + input.width, y: input.y + input.height },
        ];
      }

      const node = document.addNode({
        id: input.id,
        kind: input.kind,
        name: input.kind,
        x: input.x,
        y: input.y,
        width: input.width,
        height: input.height,
        fill,
        stroke,
        ...(points !== undefined ? { points, closed: input.kind !== "line" } : {}),
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-shape-${node.id}`,
        label: `Create ${input.kind}`,
        execute: () => {
          if (!document.getNode(node.id)) {
            document.addNode({
              id: node.id,
              kind: node.kind,
              name: node.name,
              x: node.x,
              y: node.y,
              width: node.width,
              height: node.height,
              ...(node.fill !== undefined ? { fill: node.fill } : {}),
              ...(node.stroke !== undefined ? { stroke: node.stroke } : {}),
              ...(node.points !== undefined
                ? { points: node.points, closed: node.closed }
                : {}),
            });
          }
          markDirty();
        },
        undo: () => {
          if (document.getNode(node.id)) {
            document.removeNode(node.id);
          }
          markDirty();
        },
      });
      events.publish("design-editing.shape.created", {
        sessionId: sessionId(),
        nodeId: node.id,
        kind: input.kind,
      });
      return node;
    },
  };
}
