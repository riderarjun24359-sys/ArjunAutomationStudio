import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface IconEntry {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly pathData: string;
  readonly keywords: readonly string[];
}

export interface IconsLibrary {
  list(category?: string): readonly IconEntry[];
  get(id: string): IconEntry | undefined;
  search(query: string): readonly IconEntry[];
  register(icon: IconEntry): IconEntry;
}

const BUILTIN: readonly IconEntry[] = Object.freeze([
  Object.freeze({
    id: "icon-star",
    name: "Star",
    category: "shapes",
    pathData: "M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z",
    keywords: Object.freeze(["star", "favorite"]),
  }),
  Object.freeze({
    id: "icon-check",
    name: "Check",
    category: "actions",
    pathData: "M4 12l4 4 12-12",
    keywords: Object.freeze(["check", "ok", "done"]),
  }),
  Object.freeze({
    id: "icon-arrow-right",
    name: "Arrow Right",
    category: "arrows",
    pathData: "M4 12h16M14 6l6 6-6 6",
    keywords: Object.freeze(["arrow", "next"]),
  }),
]);

export function createIconsLibrary(deps: {
  events: EventBus;
  sessionId: () => string;
}): IconsLibrary {
  const { events, sessionId } = deps;
  const icons = new Map<string, IconEntry>(BUILTIN.map((i) => [i.id, i]));

  return {
    list(category) {
      const all = [...icons.values()];
      return Object.freeze(
        category ? all.filter((i) => i.category === category) : all,
      );
    },
    get(id) {
      return icons.get(id);
    },
    search(query) {
      const q = query.toLowerCase();
      return Object.freeze(
        [...icons.values()].filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.keywords.some((k) => k.includes(q)),
        ),
      );
    },
    register(icon) {
      const frozen = Object.freeze({
        ...icon,
        keywords: Object.freeze([...icon.keywords]),
      });
      icons.set(frozen.id, frozen);
      events.publish("design-editing.icon.registered", {
        sessionId: sessionId(),
        iconId: frozen.id,
      });
      return frozen;
    },
  };
}
