import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface IllustrationEntry {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly width: number;
  readonly height: number;
  readonly svgSnippet: string;
}

export interface IllustrationsLibrary {
  list(category?: string): readonly IllustrationEntry[];
  get(id: string): IllustrationEntry | undefined;
  register(entry: IllustrationEntry): IllustrationEntry;
}

export function createIllustrationsLibrary(deps: {
  events: EventBus;
  sessionId: () => string;
}): IllustrationsLibrary {
  const { events, sessionId } = deps;
  const items = new Map<string, IllustrationEntry>();

  items.set(
    "ill-hero-workspace",
    Object.freeze({
      id: "ill-hero-workspace",
      name: "Hero Workspace",
      category: "marketing",
      width: 800,
      height: 600,
      svgSnippet:
        '<svg viewBox="0 0 800 600"><rect width="800" height="600" fill="#e8eef7"/><circle cx="400" cy="300" r="120" fill="#3a6ea5"/></svg>',
    }),
  );
  items.set(
    "ill-empty-canvas",
    Object.freeze({
      id: "ill-empty-canvas",
      name: "Empty Canvas",
      category: "empty-state",
      width: 480,
      height: 320,
      svgSnippet:
        '<svg viewBox="0 0 480 320"><rect width="480" height="320" fill="#f6f7f9"/><rect x="80" y="60" width="320" height="200" fill="none" stroke="#9aa3b2" stroke-dasharray="8 6"/></svg>',
    }),
  );

  return {
    list(category) {
      const all = [...items.values()];
      return Object.freeze(
        category ? all.filter((i) => i.category === category) : all,
      );
    },
    get(id) {
      return items.get(id);
    },
    register(entry) {
      const frozen = Object.freeze({ ...entry });
      items.set(frozen.id, frozen);
      events.publish("design-editing.illustration.registered", {
        sessionId: sessionId(),
        illustrationId: frozen.id,
      });
      return frozen;
    },
  };
}
