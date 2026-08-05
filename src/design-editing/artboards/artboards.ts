import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { Artboard } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface ArtboardsService {
  list(pageId?: string): readonly Artboard[];
  get(id: string): Artboard | undefined;
  create(input: {
    id: string;
    pageId?: string;
    name?: string;
    width?: number;
    height?: number;
    x?: number;
    y?: number;
  }): Artboard;
  remove(id: string): void;
  resize(id: string, width: number, height: number): Artboard;
}

export function createArtboardsService(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): ArtboardsService {
  const { document, undoRedo, markDirty, sessionId, events } = deps;

  return {
    list(pageId) {
      return document.listArtboards(pageId);
    },

    get(id) {
      return document.getArtboard(id);
    },

    create(input) {
      const pageId = input.pageId ?? document.getActivePageId();
      const ab = document.addArtboard({
        id: input.id,
        pageId,
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.width !== undefined ? { width: input.width } : {}),
        ...(input.height !== undefined ? { height: input.height } : {}),
        ...(input.x !== undefined ? { x: input.x } : {}),
        ...(input.y !== undefined ? { y: input.y } : {}),
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-ab-add-${ab.id}`,
        label: `Add artboard ${ab.name}`,
        execute: () => {
          if (!document.getArtboard(ab.id)) {
            document.addArtboard({
              id: ab.id,
              pageId: ab.pageId,
              name: ab.name,
              width: ab.width,
              height: ab.height,
              x: ab.x,
              y: ab.y,
            });
          }
          markDirty();
        },
        undo: () => {
          if (document.getArtboard(ab.id)) {
            document.removeArtboard(ab.id);
          }
          markDirty();
        },
      });
      events.publish("design-editing.artboard.created", {
        sessionId: sessionId(),
        artboardId: ab.id,
      });
      return ab;
    },

    remove(id) {
      const prev = document.getArtboard(id);
      if (!prev) {
        throw new Error(`Artboard not found: ${id}`);
      }
      document.removeArtboard(id);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-ab-rm-${id}`,
        label: `Remove artboard ${prev.name}`,
        execute: () => {
          if (document.getArtboard(id)) {
            document.removeArtboard(id);
          }
          markDirty();
        },
        undo: () => {
          if (!document.getArtboard(id)) {
            document.addArtboard({
              id: prev.id,
              pageId: prev.pageId,
              name: prev.name,
              width: prev.width,
              height: prev.height,
              x: prev.x,
              y: prev.y,
            });
          }
          markDirty();
        },
      });
    },

    resize(id, width, height) {
      const prev = document.getArtboard(id);
      if (!prev) {
        throw new Error(`Artboard not found: ${id}`);
      }
      document.removeArtboard(id);
      const next = document.addArtboard({
        id: prev.id,
        pageId: prev.pageId,
        name: prev.name,
        x: prev.x,
        y: prev.y,
        width,
        height,
      });
      markDirty();
      return next;
    },
  };
}
