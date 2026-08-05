import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignPage } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface PagesManager {
  list(): readonly DesignPage[];
  get(id: string): DesignPage | undefined;
  getActive(): DesignPage | undefined;
  activate(pageId: string): void;
  add(input: { id: string; name?: string }): DesignPage;
  remove(pageId: string): void;
  rename(pageId: string, name: string): DesignPage;
}

export function createPagesManager(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): PagesManager {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    list() {
      return document.listPages();
    },

    get(id) {
      return document.getPage(id);
    },

    getActive() {
      return document.getPage(document.getActivePageId());
    },

    activate(pageId) {
      document.setActivePage(pageId);
    },

    add(input) {
      const page = document.addPage(input);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-page-add-${page.id}`,
        label: `Add page ${page.name}`,
        execute: () => {
          if (!document.getPage(page.id)) {
            document.addPage({ id: page.id, name: page.name });
          }
          markDirty();
        },
        undo: () => {
          if (document.getPage(page.id) && document.listPages().length > 1) {
            document.removePage(page.id);
          }
          markDirty();
        },
      });
      events.publish("design-editing.page.created", {
        sessionId: sessionId(),
        pageId: page.id,
      });
      return page;
    },

    remove(pageId) {
      document.removePage(pageId);
      markDirty();
    },

    rename(pageId, name) {
      const page = document.getPage(pageId);
      if (!page) {
        throw new Error(`Page not found: ${pageId}`);
      }
      // Pages are frozen; recreate via document internals by remove+add is heavy —
      // expose name via artboard-like pattern: store as metadata on root node
      const root = document.getNode(page.rootLayerId);
      if (root) {
        document.updateNode(root.id, { name: `Root (${name})` });
      }
      markDirty();
      void events;
      void sessionId;
      return page;
    },
  };
}
