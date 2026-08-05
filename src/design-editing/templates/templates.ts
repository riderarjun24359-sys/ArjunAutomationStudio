import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignTemplate } from "../types.js";

export interface TemplatesRegistry {
  list(): readonly DesignTemplate[];
  get(id: string): DesignTemplate | undefined;
  register(template: DesignTemplate): DesignTemplate;
  apply(templateId: string): {
    pageId: string;
    artboardId: string;
    nodeIds: readonly string[];
  };
}

const BUILTIN: readonly DesignTemplate[] = Object.freeze([
  Object.freeze({
    id: "tpl-social-square",
    name: "Social Square",
    category: "social",
    pageCount: 1,
    artboardWidth: 1080,
    artboardHeight: 1080,
  }),
  Object.freeze({
    id: "tpl-presentation-16x9",
    name: "Presentation 16:9",
    category: "presentation",
    pageCount: 1,
    artboardWidth: 1920,
    artboardHeight: 1080,
  }),
  Object.freeze({
    id: "tpl-poster-a3",
    name: "Poster A3",
    category: "print",
    pageCount: 1,
    artboardWidth: 3508,
    artboardHeight: 4961,
  }),
]);

export function createTemplatesRegistry(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  markDirty: () => void;
}): TemplatesRegistry {
  const { events, document, sessionId, markDirty } = deps;
  const templates = new Map<string, DesignTemplate>(
    BUILTIN.map((t) => [t.id, t]),
  );

  return {
    list() {
      return Object.freeze([...templates.values()]);
    },

    get(id) {
      return templates.get(id);
    },

    register(template) {
      const frozen = Object.freeze({ ...template });
      templates.set(frozen.id, frozen);
      events.publish("design-editing.template.registered", {
        sessionId: sessionId(),
        templateId: frozen.id,
      });
      return frozen;
    },

    apply(templateId) {
      const tpl = templates.get(templateId);
      if (!tpl) {
        throw new Error(`Template not found: ${templateId}`);
      }
      const pageId = `tpl-page-${templateId}-${Date.now()}`;
      const page = document.addPage({
        id: pageId,
        name: tpl.name,
      });
      document.setActivePage(page.id);
      const artboardId = `tpl-ab-${templateId}-${Date.now()}`;
      document.addArtboard({
        id: artboardId,
        pageId: page.id,
        name: `${tpl.name} Artboard`,
        width: tpl.artboardWidth,
        height: tpl.artboardHeight,
        x: 0,
        y: 0,
      });
      const titleId = `tpl-title-${Date.now()}`;
      document.addNode({
        id: titleId,
        kind: "text",
        name: "Title",
        x: 80,
        y: 80,
        width: Math.min(800, tpl.artboardWidth - 160),
        height: 64,
        text: tpl.name,
        fontSize: 48,
        fontFamily: "Source Sans 3",
      });
      const frameId = `tpl-frame-${Date.now()}`;
      document.addNode({
        id: frameId,
        kind: "rect",
        name: "Frame",
        x: 80,
        y: 180,
        width: Math.min(640, tpl.artboardWidth - 160),
        height: Math.min(360, tpl.artboardHeight - 280),
        fill: {
          type: "solid",
          color: { r: 0.93, g: 0.94, b: 0.96, a: 1 },
        },
      });
      markDirty();
      events.publish("design-editing.template.applied", {
        sessionId: sessionId(),
        templateId,
        pageId: page.id,
      });
      return {
        pageId: page.id,
        artboardId,
        nodeIds: Object.freeze([titleId, frameId]),
      };
    },
  };
}
