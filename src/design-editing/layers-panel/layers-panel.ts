import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";

export interface LayerEntry {
  readonly id: string;
  readonly name: string;
  readonly kind: DesignNode["kind"];
  readonly depth: number;
  readonly visible: boolean;
  readonly locked: boolean;
  readonly childCount: number;
}

export interface LayersPanel {
  listFlat(pageId?: string): readonly LayerEntry[];
  setVisible(nodeId: string, visible: boolean): DesignNode;
  setLocked(nodeId: string, locked: boolean): DesignNode;
  rename(nodeId: string, name: string): DesignNode;
  moveUp(nodeId: string): void;
  moveDown(nodeId: string): void;
}

export function createLayersPanel(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  markDirty: () => void;
}): LayersPanel {
  const { events, document, sessionId, markDirty } = deps;

  function reorderSibling(nodeId: string, delta: number): void {
    const node = document.getNode(nodeId);
    if (!node?.parentId) {
      return;
    }
    const parent = document.getNode(node.parentId);
    if (!parent) {
      return;
    }
    const ids = [...parent.childIds];
    const idx = ids.indexOf(nodeId);
    if (idx < 0) {
      return;
    }
    const target = idx + delta;
    if (target < 0 || target >= ids.length) {
      return;
    }
    ids.splice(idx, 1);
    ids.splice(target, 0, nodeId);
    // Rebuild parent child order via detach/attach
    for (const id of [...parent.childIds]) {
      document.setParent(id, null);
    }
    for (const id of ids) {
      document.setParent(id, parent.id);
    }
    markDirty();
    events.publish("design-editing.layers.reordered", {
      sessionId: sessionId(),
      nodeId,
      parentId: parent.id,
    });
  }

  return {
    listFlat(pageId) {
      const page = document.getPage(pageId ?? document.getActivePageId());
      if (!page) {
        return Object.freeze([]);
      }
      const out: LayerEntry[] = [];
      const walk = (id: string, depth: number): void => {
        const n = document.getNode(id);
        if (!n) {
          return;
        }
        if (depth > 0 || n.id !== page.rootLayerId) {
          out.push(
            Object.freeze({
              id: n.id,
              name: n.name,
              kind: n.kind,
              depth: n.id === page.rootLayerId ? 0 : depth,
              visible: n.visible,
              locked: n.locked,
              childCount: n.childIds.length,
            }),
          );
        }
        for (const c of n.childIds) {
          walk(c, depth + (n.id === page.rootLayerId ? 0 : 1));
        }
      };
      walk(page.rootLayerId, 0);
      // Skip root in listing for UX — list its children at depth 0
      const children = document.listChildren(page.rootLayerId);
      const flat: LayerEntry[] = [];
      const walkChildren = (nodes: readonly DesignNode[], depth: number): void => {
        for (const n of nodes) {
          flat.push(
            Object.freeze({
              id: n.id,
              name: n.name,
              kind: n.kind,
              depth,
              visible: n.visible,
              locked: n.locked,
              childCount: n.childIds.length,
            }),
          );
          walkChildren(document.listChildren(n.id), depth + 1);
        }
      };
      walkChildren(children, 0);
      void out;
      return Object.freeze(flat);
    },

    setVisible(nodeId, visible) {
      const n = document.updateNode(nodeId, { visible });
      markDirty();
      return n;
    },

    setLocked(nodeId, locked) {
      const n = document.updateNode(nodeId, { locked });
      markDirty();
      return n;
    },

    rename(nodeId, name) {
      const n = document.updateNode(nodeId, { name });
      markDirty();
      return n;
    },

    moveUp(nodeId) {
      reorderSibling(nodeId, -1);
    },

    moveDown(nodeId) {
      reorderSibling(nodeId, 1);
    },
  };
}
