import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface TextTool {
  create(input: {
    id: string;
    x: number;
    y: number;
    text: string;
    fontSize?: number;
    fontFamily?: string;
    width?: number;
    height?: number;
  }): DesignNode;
  setText(nodeId: string, text: string): DesignNode;
}

export function createTextTool(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): TextTool {
  const { document, undoRedo, markDirty, events, sessionId } = deps;

  return {
    create(input) {
      const fontSize = input.fontSize ?? 24;
      const node = document.addNode({
        id: input.id,
        kind: "text",
        name: "Text",
        x: input.x,
        y: input.y,
        width: input.width ?? Math.max(40, input.text.length * fontSize * 0.55),
        height: input.height ?? fontSize * 1.4,
        text: input.text,
        fontSize,
        fontFamily: input.fontFamily ?? "Inter",
        fill: {
          type: "solid",
          color: { r: 0.05, g: 0.05, b: 0.08, a: 1 },
        },
      });
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-text-${node.id}`,
        label: "Create text",
        execute: () => undefined,
        undo: () => {
          if (document.getNode(node.id)) {
            document.removeNode(node.id);
          }
          markDirty();
        },
      });
      events.publish("design-editing.text.created", {
        sessionId: sessionId(),
        nodeId: node.id,
      });
      return node;
    },

    setText(nodeId, text) {
      const prev = document.getNode(nodeId);
      if (!prev || prev.kind !== "text") {
        throw new Error(`Text node not found: ${nodeId}`);
      }
      const next = document.updateNode(nodeId, { text });
      markDirty();
      const previousText = prev.text ?? "";
      undoRedo.pushApplied({
        id: `cmd-text-edit-${nodeId}-${Date.now()}`,
        label: "Edit text",
        execute: () => {
          document.updateNode(nodeId, { text });
          markDirty();
        },
        undo: () => {
          document.updateNode(nodeId, { text: previousText });
          markDirty();
        },
      });
      return next;
    },
  };
}
