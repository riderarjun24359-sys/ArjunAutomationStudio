import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface PatternEntry {
  readonly id: string;
  readonly name: string;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly svgTile: string;
}

export interface PatternLibrary {
  list(): readonly PatternEntry[];
  get(id: string): PatternEntry | undefined;
  register(pattern: PatternEntry): PatternEntry;
}

export function createPatternLibrary(deps: {
  events: EventBus;
  sessionId: () => string;
}): PatternLibrary {
  const { events, sessionId } = deps;
  const patterns = new Map<string, PatternEntry>();

  patterns.set(
    "pat-dots",
    Object.freeze({
      id: "pat-dots",
      name: "Dots",
      tileWidth: 16,
      tileHeight: 16,
      svgTile:
        '<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#667"/></pattern>',
    }),
  );
  patterns.set(
    "pat-stripes",
    Object.freeze({
      id: "pat-stripes",
      name: "Stripes",
      tileWidth: 12,
      tileHeight: 12,
      svgTile:
        '<pattern id="stripes" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0" stroke="#889" stroke-width="2"/></pattern>',
    }),
  );

  return {
    list() {
      return Object.freeze([...patterns.values()]);
    },
    get(id) {
      return patterns.get(id);
    },
    register(pattern) {
      const frozen = Object.freeze({ ...pattern });
      patterns.set(frozen.id, frozen);
      events.publish("design-editing.pattern.registered", {
        sessionId: sessionId(),
        patternId: frozen.id,
      });
      return frozen;
    },
  };
}
