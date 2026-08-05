import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface DistributionService {
  distributeHorizontal(nodeIds: readonly string[]): readonly DesignNode[];
  distributeVertical(nodeIds: readonly string[]): readonly DesignNode[];
}

export function createDistributionService(deps: {
  document: DesignDocument;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): DistributionService {
  const { document, undoRedo, markDirty } = deps;

  function distribute(
    nodeIds: readonly string[],
    axis: "x" | "y",
  ): readonly DesignNode[] {
    const nodes = nodeIds
      .map((id) => document.getNode(id))
      .filter((n): n is DesignNode => Boolean(n))
      .sort((a, b) => (axis === "x" ? a.x - b.x : a.y - b.y));
    if (nodes.length < 3) {
      return Object.freeze(nodes);
    }
    const first = nodes[0]!;
    const last = nodes[nodes.length - 1]!;
    const span =
      axis === "x"
        ? last.x + last.width - first.x
        : last.y + last.height - first.y;
    const totalSize = nodes.reduce(
      (sum, n) => sum + (axis === "x" ? n.width : n.height),
      0,
    );
    const gap = (span - totalSize) / (nodes.length - 1);
    const prev = nodes.map((n) => ({ id: n.id, x: n.x, y: n.y }));
    const updated: DesignNode[] = [];
    let cursor = axis === "x" ? first.x : first.y;
    for (const n of nodes) {
      if (axis === "x") {
        updated.push(document.updateNode(n.id, { x: cursor }));
        cursor += n.width + gap;
      } else {
        updated.push(document.updateNode(n.id, { y: cursor }));
        cursor += n.height + gap;
      }
    }
    markDirty();
    undoRedo.pushApplied({
      id: `cmd-dist-${axis}-${Date.now()}`,
      label: `Distribute ${axis}`,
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
  }

  return {
    distributeHorizontal(nodeIds) {
      return distribute(nodeIds, "x");
    },
    distributeVertical(nodeIds) {
      return distribute(nodeIds, "y");
    },
  };
}
