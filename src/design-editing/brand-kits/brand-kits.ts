import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { BrandKit, ColorRGBA } from "../types.js";

export interface BrandKitsRegistry {
  list(): readonly BrandKit[];
  get(id: string): BrandKit | undefined;
  register(kit: BrandKit): BrandKit;
  addColor(kitId: string, color: ColorRGBA): BrandKit;
}

export function createBrandKitsRegistry(deps: {
  events: EventBus;
  sessionId: () => string;
}): BrandKitsRegistry {
  const { events, sessionId } = deps;
  const kits = new Map<string, BrandKit>();

  kits.set(
    "brand-default",
    Object.freeze({
      id: "brand-default",
      name: "Studio Default",
      colors: Object.freeze([
        Object.freeze({ r: 0.1, g: 0.2, b: 0.45, a: 1 }),
        Object.freeze({ r: 0.95, g: 0.55, b: 0.15, a: 1 }),
        Object.freeze({ r: 0.95, g: 0.95, b: 0.97, a: 1 }),
      ]),
      fonts: Object.freeze(["Source Sans 3", "IBM Plex Mono"]),
      logoAssetIds: Object.freeze([] as string[]),
    }),
  );

  return {
    list() {
      return Object.freeze([...kits.values()]);
    },
    get(id) {
      return kits.get(id);
    },
    register(kit) {
      const frozen = Object.freeze({
        ...kit,
        colors: Object.freeze(kit.colors.map((c) => Object.freeze({ ...c }))),
        fonts: Object.freeze([...kit.fonts]),
        logoAssetIds: Object.freeze([...kit.logoAssetIds]),
      });
      kits.set(frozen.id, frozen);
      events.publish("design-editing.brand-kit.registered", {
        sessionId: sessionId(),
        kitId: frozen.id,
      });
      return frozen;
    },
    addColor(kitId, color) {
      const kit = kits.get(kitId);
      if (!kit) {
        throw new Error(`Brand kit not found: ${kitId}`);
      }
      return this.register({
        ...kit,
        colors: [...kit.colors, color],
      });
    },
  };
}
