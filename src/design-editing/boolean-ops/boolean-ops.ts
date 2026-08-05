import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  booleanAabb,
  polygonArea,
  rectPolygon,
} from "../geometry/polygon-boolean.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { BooleanOp, DesignNode, PathPoint } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface BooleanOpsService {
  apply(input: {
    resultId: string;
    aId: string;
    bId: string;
    op: BooleanOp;
    removeSources?: boolean;
  }): DesignNode;
  previewArea(aId: string, bId: string, op: BooleanOp): number;
}

function nodePolygon(n: DesignNode): PathPoint[] {
  if (n.points && n.points.length >= 3) {
    return n.points.map((p) => ({ x: p.x, y: p.y }));
  }
  return rectPolygon(n.x, n.y, n.width, n.height);
}

export function createBooleanOpsService(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): BooleanOpsService {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    previewArea(aId, bId, op) {
      const a = document.getNode(aId);
      const b = document.getNode(bId);
      if (!a || !b) {
        return 0;
      }
      const parts = booleanAabb(nodePolygon(a), nodePolygon(b), op);
      return parts.reduce((sum, p) => sum + polygonArea(p), 0);
    },

    apply(input) {
      const a = document.getNode(input.aId);
      const b = document.getNode(input.bId);
      if (!a || !b) {
        throw new Error("Boolean operands not found");
      }
      const parts = booleanAabb(nodePolygon(a), nodePolygon(b), input.op);
      if (parts.length === 0) {
        throw new Error(`Boolean ${input.op} produced empty geometry`);
      }
      const primary = parts[0]!;
      const xs = primary.map((p) => p.x);
      const ys = primary.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);
      const node = document.addNode({
        id: input.resultId,
        kind: "path",
        name: `Boolean ${input.op}`,
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        points: primary,
        closed: true,
        fill: a.fill ?? {
          type: "solid",
          color: { r: 0.3, g: 0.3, b: 0.35, a: 1 },
        },
      });
      if (input.removeSources !== false) {
        document.removeNode(input.aId);
        document.removeNode(input.bId);
      }
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-bool-${input.resultId}`,
        label: `Boolean ${input.op}`,
        execute: () => undefined,
        undo: () => {
          if (document.getNode(input.resultId)) {
            document.removeNode(input.resultId);
          }
          markDirty();
        },
      });
      events.publish("design-editing.boolean.applied", {
        sessionId: sessionId(),
        resultId: input.resultId,
        op: input.op,
        partCount: parts.length,
      });
      return node;
    },
  };
}
