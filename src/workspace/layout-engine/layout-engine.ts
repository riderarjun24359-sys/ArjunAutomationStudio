import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SplitOrientation } from "../types.js";

export type LayoutNode =
  | LayoutLeaf
  | LayoutSplit;

export interface LayoutLeaf {
  readonly type: "leaf";
  readonly id: string;
  readonly panelSlotId: string;
}

export interface LayoutSplit {
  readonly type: "split";
  readonly id: string;
  readonly orientation: SplitOrientation;
  readonly ratio: number;
  readonly first: LayoutNode;
  readonly second: LayoutNode;
}

export interface WorkspaceLayout {
  readonly workspaceId: string;
  readonly root: LayoutNode;
}

export interface LayoutEngine {
  ensure(workspaceId: string, defaultPanelId?: string): WorkspaceLayout;
  get(workspaceId: string): WorkspaceLayout | undefined;
  split(
    workspaceId: string,
    leafId: string,
    orientation: SplitOrientation,
    newPanelSlotId: string,
    ratio?: number,
  ): WorkspaceLayout;
  setRatio(workspaceId: string, splitId: string, ratio: number): WorkspaceLayout;
  findLeaf(workspaceId: string, leafId: string): LayoutLeaf | undefined;
  listLeaves(workspaceId: string): readonly LayoutLeaf[];
  reset(workspaceId: string, panelSlotId: string): WorkspaceLayout;
}

function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function walkLeaves(node: LayoutNode, out: LayoutLeaf[]): void {
  if (node.type === "leaf") {
    out.push(node);
    return;
  }
  walkLeaves(node.first, out);
  walkLeaves(node.second, out);
}

function replaceNode(
  node: LayoutNode,
  targetId: string,
  replacement: LayoutNode,
): LayoutNode | undefined {
  if (node.id === targetId) {
    return replacement;
  }
  if (node.type === "leaf") {
    return undefined;
  }
  const first = replaceNode(node.first, targetId, replacement);
  if (first) {
    return { ...node, first };
  }
  const second = replaceNode(node.second, targetId, replacement);
  if (second) {
    return { ...node, second };
  }
  return undefined;
}

function updateSplitRatio(
  node: LayoutNode,
  splitId: string,
  ratio: number,
): LayoutNode | undefined {
  if (node.type === "split" && node.id === splitId) {
    return { ...node, ratio };
  }
  if (node.type === "leaf") {
    return undefined;
  }
  const first = updateSplitRatio(node.first, splitId, ratio);
  if (first) {
    return { ...node, first };
  }
  const second = updateSplitRatio(node.second, splitId, ratio);
  if (second) {
    return { ...node, second };
  }
  return undefined;
}

/**
 * Layout Engine — logical split-tree layouts per workspace (not pixels).
 */
export function createLayoutEngine(deps: { events: EventBus }): LayoutEngine {
  const { events } = deps;
  const layouts = new Map<string, WorkspaceLayout>();

  function publish(workspaceId: string, reason: string): void {
    events.publish("layout.changed", { workspaceId, reason });
  }

  return {
    ensure(workspaceId, defaultSlotId = "main") {
      const existing = layouts.get(workspaceId);
      if (existing) {
        return existing;
      }
      const layout: WorkspaceLayout = {
        workspaceId,
        root: {
          type: "leaf",
          id: newId("leaf"),
          panelSlotId: defaultSlotId,
        },
      };
      layouts.set(workspaceId, layout);
      publish(workspaceId, "ensure");
      return layout;
    },

    get(workspaceId) {
      return layouts.get(workspaceId);
    },

    split(workspaceId, leafId, orientation, newPanelSlotId, ratio = 0.5) {
      const layout = layouts.get(workspaceId);
      if (!layout) {
        throw new Error(`No layout for workspace: ${workspaceId}`);
      }
      const leaf = this.findLeaf(workspaceId, leafId);
      if (!leaf) {
        throw new Error(`Layout leaf not found: ${leafId}`);
      }
      const clamped = Math.min(0.9, Math.max(0.1, ratio));
      const splitNode: LayoutSplit = {
        type: "split",
        id: newId("split"),
        orientation,
        ratio: clamped,
        first: leaf,
        second: {
          type: "leaf",
          id: newId("leaf"),
          panelSlotId: newPanelSlotId,
        },
      };
      const nextRoot = replaceNode(layout.root, leafId, splitNode);
      if (!nextRoot) {
        throw new Error(`Failed to split leaf: ${leafId}`);
      }
      const next: WorkspaceLayout = { workspaceId, root: nextRoot };
      layouts.set(workspaceId, next);
      publish(workspaceId, "split");
      return next;
    },

    setRatio(workspaceId, splitId, ratio) {
      const layout = layouts.get(workspaceId);
      if (!layout) {
        throw new Error(`No layout for workspace: ${workspaceId}`);
      }
      const clamped = Math.min(0.9, Math.max(0.1, ratio));
      const nextRoot = updateSplitRatio(layout.root, splitId, clamped);
      if (!nextRoot) {
        throw new Error(`Split not found: ${splitId}`);
      }
      const next: WorkspaceLayout = { workspaceId, root: nextRoot };
      layouts.set(workspaceId, next);
      publish(workspaceId, "ratio");
      return next;
    },

    findLeaf(workspaceId, leafId) {
      const layout = layouts.get(workspaceId);
      if (!layout) {
        return undefined;
      }
      return this.listLeaves(workspaceId).find((l) => l.id === leafId);
    },

    listLeaves(workspaceId) {
      const layout = layouts.get(workspaceId);
      if (!layout) {
        return Object.freeze([]);
      }
      const leaves: LayoutLeaf[] = [];
      walkLeaves(layout.root, leaves);
      return Object.freeze(leaves);
    },

    reset(workspaceId, panelSlotId) {
      const layout: WorkspaceLayout = {
        workspaceId,
        root: {
          type: "leaf",
          id: newId("leaf"),
          panelSlotId,
        },
      };
      layouts.set(workspaceId, layout);
      publish(workspaceId, "reset");
      return layout;
    },
  };
}
