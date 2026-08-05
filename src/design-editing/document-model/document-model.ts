import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  Artboard,
  DesignDocumentSnapshot,
  DesignNode,
  DesignPage,
  DesignSelection,
  Fill,
  NodeKind,
  PathPoint,
  Stroke,
} from "../types.js";

export interface DesignDocumentSession {
  readonly sessionId: string;
  readonly workspaceId: string;
  readonly projectId: string;
  readonly documentId: string;
}

export interface CreateNodeInput {
  readonly id: string;
  readonly kind: NodeKind;
  readonly name?: string;
  readonly parentId?: string | null;
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly rotationDeg?: number;
  readonly opacity?: number;
  readonly fill?: Fill;
  readonly stroke?: Stroke;
  readonly points?: readonly PathPoint[];
  readonly closed?: boolean;
  readonly text?: string;
  readonly fontSize?: number;
  readonly fontFamily?: string;
  readonly assetId?: string;
  readonly componentId?: string;
}

export interface DesignDocument {
  open(input: {
    sessionId: string;
    workspaceId: string;
    projectId: string;
    documentId: string;
    documentName?: string;
  }): DesignDocumentSession;
  close(): void;
  getSession(): DesignDocumentSession | undefined;
  exportSnapshot(): DesignDocumentSnapshot;
  importSnapshot(snap: DesignDocumentSnapshot): void;
  listPages(): readonly DesignPage[];
  getPage(id: string): DesignPage | undefined;
  getActivePageId(): string;
  setActivePage(pageId: string): void;
  listArtboards(pageId?: string): readonly Artboard[];
  getArtboard(id: string): Artboard | undefined;
  getNode(id: string): DesignNode | undefined;
  listNodes(pageId?: string): readonly DesignNode[];
  listChildren(parentId: string): readonly DesignNode[];
  addPage(input: { id: string; name?: string }): DesignPage;
  removePage(pageId: string): void;
  addArtboard(input: {
    id: string;
    pageId: string;
    name?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  }): Artboard;
  removeArtboard(artboardId: string): void;
  addNode(input: CreateNodeInput): DesignNode;
  updateNode(id: string, patch: Partial<Omit<DesignNode, "id" | "childIds">>): DesignNode;
  removeNode(id: string): void;
  setParent(nodeId: string, parentId: string | null): void;
  getSelection(): DesignSelection;
  select(nodeIds: readonly string[]): DesignSelection;
  clearSelection(): void;
  nodeCount(): number;
}

function freezeNode(n: DesignNode): DesignNode {
  return Object.freeze({
    ...n,
    childIds: Object.freeze([...n.childIds]),
    ...(n.points !== undefined
      ? { points: Object.freeze(n.points.map((p) => Object.freeze({ ...p }))) }
      : {}),
  });
}

export function createDesignDocument(deps: {
  events: EventBus;
}): DesignDocument {
  const { events } = deps;
  let session: DesignDocumentSession | undefined;
  let documentName = "Untitled";
  let activePageId = "";
  const pages = new Map<string, DesignPage>();
  const artboards = new Map<string, Artboard>();
  const nodes = new Map<string, DesignNode>();
  let selection: string[] = [];

  function requireSession(): DesignDocumentSession {
    if (!session) {
      throw new Error("No design document session open");
    }
    return session;
  }

  function ensureRoot(pageId: string): string {
    const rootId = `${pageId}-root`;
    if (!nodes.has(rootId)) {
      nodes.set(
        rootId,
        freezeNode({
          id: rootId,
          kind: "group",
          name: "Root",
          parentId: null,
          visible: true,
          locked: false,
          x: 0,
          y: 0,
          width: 0,
          height: 0,
          rotationDeg: 0,
          opacity: 1,
          childIds: [],
        }),
      );
    }
    return rootId;
  }

  function attachChild(parentId: string, childId: string): void {
    const parent = nodes.get(parentId);
    if (!parent) {
      throw new Error(`Parent not found: ${parentId}`);
    }
    if (parent.childIds.includes(childId)) {
      return;
    }
    nodes.set(
      parentId,
      freezeNode({
        ...parent,
        childIds: [...parent.childIds, childId],
      }),
    );
  }

  function detachChild(parentId: string, childId: string): void {
    const parent = nodes.get(parentId);
    if (!parent) {
      return;
    }
    nodes.set(
      parentId,
      freezeNode({
        ...parent,
        childIds: parent.childIds.filter((id) => id !== childId),
      }),
    );
  }

  function collectDescendants(rootId: string): string[] {
    const out: string[] = [];
    const stack = [rootId];
    while (stack.length > 0) {
      const id = stack.pop()!;
      out.push(id);
      const n = nodes.get(id);
      if (n) {
        for (const c of n.childIds) {
          stack.push(c);
        }
      }
    }
    return out;
  }

  return {
    open(input) {
      if (session) {
        throw new Error("Design document session already open");
      }
      pages.clear();
      artboards.clear();
      nodes.clear();
      selection = [];
      documentName = input.documentName ?? "Untitled";
      const pageId = `${input.documentId}-page-1`;
      const rootId = ensureRoot(pageId);
      const page: DesignPage = Object.freeze({
        id: pageId,
        name: "Page 1",
        order: 0,
        rootLayerId: rootId,
        artboardIds: Object.freeze([] as string[]),
      });
      pages.set(pageId, page);
      activePageId = pageId;

      const artboardId = `${input.documentId}-artboard-1`;
      const artboard: Artboard = Object.freeze({
        id: artboardId,
        pageId,
        name: "Artboard 1",
        x: 0,
        y: 0,
        width: 1920,
        height: 1080,
      });
      artboards.set(artboardId, artboard);
      pages.set(
        pageId,
        Object.freeze({
          ...page,
          artboardIds: Object.freeze([artboardId]),
        }),
      );

      session = Object.freeze({
        sessionId: input.sessionId,
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        documentId: input.documentId,
      });

      events.publish("design-editing.document.opened", {
        sessionId: input.sessionId,
        documentId: input.documentId,
        projectId: input.projectId,
      });
      return session;
    },

    close() {
      const s = session;
      if (!s) {
        return;
      }
      events.publish("design-editing.document.closed", {
        sessionId: s.sessionId,
        documentId: s.documentId,
      });
      session = undefined;
      pages.clear();
      artboards.clear();
      nodes.clear();
      selection = [];
      activePageId = "";
    },

    getSession() {
      return session;
    },

    exportSnapshot() {
      const s = requireSession();
      return Object.freeze({
        schemaVersion: 1 as const,
        documentId: s.documentId,
        name: documentName,
        pages: Object.freeze([...pages.values()].sort((a, b) => a.order - b.order)),
        artboards: Object.freeze([...artboards.values()]),
        nodes: Object.freeze([...nodes.values()]),
        activePageId,
        selection: Object.freeze([...selection]),
      });
    },

    importSnapshot(snap) {
      requireSession();
      pages.clear();
      artboards.clear();
      nodes.clear();
      documentName = snap.name;
      activePageId = snap.activePageId;
      selection = [...snap.selection];
      for (const p of snap.pages) {
        pages.set(p.id, Object.freeze({ ...p, artboardIds: Object.freeze([...p.artboardIds]) }));
      }
      for (const a of snap.artboards) {
        artboards.set(a.id, Object.freeze({ ...a }));
      }
      for (const n of snap.nodes) {
        nodes.set(n.id, freezeNode(n));
      }
      events.publish("design-editing.document.imported", {
        sessionId: requireSession().sessionId,
        documentId: snap.documentId,
        nodeCount: snap.nodes.length,
      });
    },

    listPages() {
      return Object.freeze([...pages.values()].sort((a, b) => a.order - b.order));
    },

    getPage(id) {
      return pages.get(id);
    },

    getActivePageId() {
      return activePageId;
    },

    setActivePage(pageId) {
      if (!pages.has(pageId)) {
        throw new Error(`Page not found: ${pageId}`);
      }
      activePageId = pageId;
      selection = [];
      events.publish("design-editing.page.activated", {
        sessionId: requireSession().sessionId,
        pageId,
      });
    },

    listArtboards(pageId) {
      const all = [...artboards.values()];
      const filtered = pageId ? all.filter((a) => a.pageId === pageId) : all;
      return Object.freeze(filtered);
    },

    getArtboard(id) {
      return artboards.get(id);
    },

    getNode(id) {
      return nodes.get(id);
    },

    listNodes(pageId) {
      const page = pages.get(pageId ?? activePageId);
      if (!page) {
        return Object.freeze([]);
      }
      const ids = collectDescendants(page.rootLayerId);
      return Object.freeze(ids.map((id) => nodes.get(id)!).filter(Boolean));
    },

    listChildren(parentId) {
      const parent = nodes.get(parentId);
      if (!parent) {
        return Object.freeze([]);
      }
      return Object.freeze(
        parent.childIds.map((id) => nodes.get(id)!).filter(Boolean),
      );
    },

    addPage(input) {
      const s = requireSession();
      if (pages.has(input.id)) {
        throw new Error(`Page already exists: ${input.id}`);
      }
      const rootId = ensureRoot(input.id);
      const page: DesignPage = Object.freeze({
        id: input.id,
        name: input.name ?? `Page ${pages.size + 1}`,
        order: pages.size,
        rootLayerId: rootId,
        artboardIds: Object.freeze([] as string[]),
      });
      pages.set(input.id, page);
      events.publish("design-editing.page.added", {
        sessionId: s.sessionId,
        pageId: input.id,
      });
      return page;
    },

    removePage(pageId) {
      const s = requireSession();
      if (pages.size <= 1) {
        throw new Error("Cannot remove the last page");
      }
      const page = pages.get(pageId);
      if (!page) {
        throw new Error(`Page not found: ${pageId}`);
      }
      for (const abId of page.artboardIds) {
        artboards.delete(abId);
      }
      for (const id of collectDescendants(page.rootLayerId)) {
        nodes.delete(id);
      }
      pages.delete(pageId);
      if (activePageId === pageId) {
        activePageId = [...pages.keys()][0]!;
      }
      events.publish("design-editing.page.removed", {
        sessionId: s.sessionId,
        pageId,
      });
    },

    addArtboard(input) {
      const s = requireSession();
      const page = pages.get(input.pageId);
      if (!page) {
        throw new Error(`Page not found: ${input.pageId}`);
      }
      if (artboards.has(input.id)) {
        throw new Error(`Artboard already exists: ${input.id}`);
      }
      const artboard: Artboard = Object.freeze({
        id: input.id,
        pageId: input.pageId,
        name: input.name ?? `Artboard ${artboards.size + 1}`,
        x: input.x ?? 0,
        y: input.y ?? 0,
        width: input.width ?? 1920,
        height: input.height ?? 1080,
      });
      artboards.set(input.id, artboard);
      pages.set(
        input.pageId,
        Object.freeze({
          ...page,
          artboardIds: Object.freeze([...page.artboardIds, input.id]),
        }),
      );
      events.publish("design-editing.artboard.added", {
        sessionId: s.sessionId,
        artboardId: input.id,
        pageId: input.pageId,
      });
      return artboard;
    },

    removeArtboard(artboardId) {
      const s = requireSession();
      const ab = artboards.get(artboardId);
      if (!ab) {
        throw new Error(`Artboard not found: ${artboardId}`);
      }
      const page = pages.get(ab.pageId);
      if (page) {
        pages.set(
          ab.pageId,
          Object.freeze({
            ...page,
            artboardIds: Object.freeze(
              page.artboardIds.filter((id) => id !== artboardId),
            ),
          }),
        );
      }
      artboards.delete(artboardId);
      events.publish("design-editing.artboard.removed", {
        sessionId: s.sessionId,
        artboardId,
      });
    },

    addNode(input) {
      const s = requireSession();
      if (nodes.has(input.id)) {
        throw new Error(`Node already exists: ${input.id}`);
      }
      const page = pages.get(activePageId);
      if (!page) {
        throw new Error("No active page");
      }
      const parentId =
        input.parentId === undefined ? page.rootLayerId : input.parentId;
      const node = freezeNode({
        id: input.id,
        kind: input.kind,
        name: input.name ?? input.kind,
        parentId,
        visible: true,
        locked: false,
        x: input.x ?? 0,
        y: input.y ?? 0,
        width: input.width ?? 100,
        height: input.height ?? 100,
        rotationDeg: input.rotationDeg ?? 0,
        opacity: input.opacity ?? 1,
        ...(input.fill !== undefined ? { fill: input.fill } : {}),
        ...(input.stroke !== undefined ? { stroke: input.stroke } : {}),
        ...(input.points !== undefined ? { points: input.points } : {}),
        ...(input.closed !== undefined ? { closed: input.closed } : {}),
        ...(input.text !== undefined ? { text: input.text } : {}),
        ...(input.fontSize !== undefined ? { fontSize: input.fontSize } : {}),
        ...(input.fontFamily !== undefined
          ? { fontFamily: input.fontFamily }
          : {}),
        ...(input.assetId !== undefined ? { assetId: input.assetId } : {}),
        ...(input.componentId !== undefined
          ? { componentId: input.componentId }
          : {}),
        childIds: [],
      });
      nodes.set(input.id, node);
      if (parentId) {
        attachChild(parentId, input.id);
      }
      events.publish("design-editing.node.added", {
        sessionId: s.sessionId,
        nodeId: input.id,
        kind: input.kind,
      });
      return node;
    },

    updateNode(id, patch) {
      const s = requireSession();
      const prev = nodes.get(id);
      if (!prev) {
        throw new Error(`Node not found: ${id}`);
      }
      const next = freezeNode({
        ...prev,
        ...patch,
        id: prev.id,
        childIds: prev.childIds,
      });
      nodes.set(id, next);
      events.publish("design-editing.node.updated", {
        sessionId: s.sessionId,
        nodeId: id,
      });
      return next;
    },

    removeNode(id) {
      const s = requireSession();
      const node = nodes.get(id);
      if (!node) {
        throw new Error(`Node not found: ${id}`);
      }
      if (node.parentId === null && node.kind === "group") {
        throw new Error("Cannot remove root layer");
      }
      const victims = collectDescendants(id);
      if (node.parentId) {
        detachChild(node.parentId, id);
      }
      for (const vid of victims) {
        nodes.delete(vid);
      }
      selection = selection.filter((sid) => !victims.includes(sid));
      events.publish("design-editing.node.removed", {
        sessionId: s.sessionId,
        nodeId: id,
      });
    },

    setParent(nodeId, parentId) {
      const node = nodes.get(nodeId);
      if (!node) {
        throw new Error(`Node not found: ${nodeId}`);
      }
      if (node.parentId) {
        detachChild(node.parentId, nodeId);
      }
      nodes.set(
        nodeId,
        freezeNode({
          ...node,
          parentId,
        }),
      );
      if (parentId) {
        attachChild(parentId, nodeId);
      }
    },

    getSelection() {
      return Object.freeze({
        nodeIds: Object.freeze([...selection]),
        pageId: activePageId,
      });
    },

    select(nodeIds) {
      const s = requireSession();
      selection = [...nodeIds].filter((id) => nodes.has(id));
      events.publish("design-editing.selection.changed", {
        sessionId: s.sessionId,
        nodeIds: Object.freeze([...selection]),
        pageId: activePageId,
      });
      return this.getSelection();
    },

    clearSelection() {
      this.select([]);
    },

    nodeCount() {
      return nodes.size;
    },
  };
}
