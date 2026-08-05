import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { GradientFill } from "../types.js";

export interface GradientPreset {
  readonly id: string;
  readonly name: string;
  readonly fill: GradientFill;
}

export interface GradientsLibrary {
  list(): readonly GradientPreset[];
  get(id: string): GradientPreset | undefined;
  register(preset: GradientPreset): GradientPreset;
}

export function createGradientsLibrary(deps: {
  events: EventBus;
  sessionId: () => string;
}): GradientsLibrary {
  const { events, sessionId } = deps;
  const presets = new Map<string, GradientPreset>();

  const seed: GradientPreset[] = [
    {
      id: "grad-sunset",
      name: "Sunset",
      fill: {
        type: "linear",
        angleDeg: 45,
        stops: [
          { offset: 0, color: { r: 1, g: 0.45, b: 0.2, a: 1 } },
          { offset: 1, color: { r: 0.6, g: 0.15, b: 0.45, a: 1 } },
        ],
      },
    },
    {
      id: "grad-ocean",
      name: "Ocean",
      fill: {
        type: "linear",
        angleDeg: 90,
        stops: [
          { offset: 0, color: { r: 0.1, g: 0.35, b: 0.65, a: 1 } },
          { offset: 1, color: { r: 0.2, g: 0.75, b: 0.8, a: 1 } },
        ],
      },
    },
    {
      id: "grad-radial-soft",
      name: "Soft Radial",
      fill: {
        type: "radial",
        stops: [
          { offset: 0, color: { r: 1, g: 1, b: 1, a: 1 } },
          { offset: 1, color: { r: 0.85, g: 0.88, b: 0.92, a: 1 } },
        ],
      },
    },
  ];

  for (const p of seed) {
    presets.set(
      p.id,
      Object.freeze({
        ...p,
        fill: Object.freeze({
          ...p.fill,
          stops: Object.freeze(p.fill.stops.map((s) => Object.freeze({ ...s, color: Object.freeze({ ...s.color }) }))),
        }),
      }),
    );
  }

  return {
    list() {
      return Object.freeze([...presets.values()]);
    },
    get(id) {
      return presets.get(id);
    },
    register(preset) {
      const frozen = Object.freeze({
        ...preset,
        fill: Object.freeze({
          ...preset.fill,
          stops: Object.freeze(
            preset.fill.stops.map((s) =>
              Object.freeze({ ...s, color: Object.freeze({ ...s.color }) }),
            ),
          ),
        }),
      });
      presets.set(frozen.id, frozen);
      events.publish("design-editing.gradient.registered", {
        sessionId: sessionId(),
        gradientId: frozen.id,
      });
      return frozen;
    },
  };
}
