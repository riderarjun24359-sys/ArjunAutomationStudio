import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignNode } from "../types.js";

export interface DesignComponent {
  readonly id: string;
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly masterNodeKind: DesignNode["kind"];
  readonly tags: readonly string[];
}

export interface ComponentLibrary {
  register(component: DesignComponent): DesignComponent;
  list(): readonly DesignComponent[];
  get(id: string): DesignComponent | undefined;
  instantiate(input: {
    instanceId: string;
    componentId: string;
    x: number;
    y: number;
  }): DesignNode;
}

export function createComponentLibrary(deps: {
  events: EventBus;
  document: DesignDocument;
  sessionId: () => string;
  markDirty: () => void;
}): ComponentLibrary {
  const { events, document, sessionId, markDirty } = deps;
  const components = new Map<string, DesignComponent>();

  // Seed a few primitives
  for (const c of [
    {
      id: "comp-button",
      name: "Button",
      width: 160,
      height: 44,
      masterNodeKind: "rect" as const,
      tags: ["ui", "control"],
    },
    {
      id: "comp-card",
      name: "Card",
      width: 320,
      height: 200,
      masterNodeKind: "rect" as const,
      tags: ["ui", "layout"],
    },
  ]) {
    components.set(
      c.id,
      Object.freeze({ ...c, tags: Object.freeze([...c.tags]) }),
    );
  }

  return {
    register(component) {
      const frozen = Object.freeze({
        ...component,
        tags: Object.freeze([...component.tags]),
      });
      components.set(frozen.id, frozen);
      events.publish("design-editing.component.registered", {
        sessionId: sessionId(),
        componentId: frozen.id,
      });
      return frozen;
    },

    list() {
      return Object.freeze([...components.values()]);
    },

    get(id) {
      return components.get(id);
    },

    instantiate(input) {
      const comp = components.get(input.componentId);
      if (!comp) {
        throw new Error(`Component not found: ${input.componentId}`);
      }
      const node = document.addNode({
        id: input.instanceId,
        kind: "component-instance",
        name: `${comp.name} Instance`,
        x: input.x,
        y: input.y,
        width: comp.width,
        height: comp.height,
        componentId: comp.id,
        fill: {
          type: "solid",
          color: { r: 0.92, g: 0.93, b: 0.96, a: 1 },
        },
      });
      markDirty();
      events.publish("design-editing.component.instantiated", {
        sessionId: sessionId(),
        componentId: comp.id,
        instanceId: node.id,
      });
      return node;
    },
  };
}
