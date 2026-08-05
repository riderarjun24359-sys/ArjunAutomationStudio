import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ColorRGBA } from "../types.js";

export interface ColorPickerState {
  readonly foreground: ColorRGBA;
  readonly background: ColorRGBA;
  readonly eyedropperSample?: ColorRGBA;
}

export interface ColorPicker {
  getState(): ColorPickerState;
  setForeground(color: ColorRGBA): ColorPickerState;
  setBackground(color: ColorRGBA): ColorPickerState;
  swap(): ColorPickerState;
  sample(color: ColorRGBA): ColorPickerState;
  fromHex(hex: string): ColorRGBA;
  toHex(color: ColorRGBA): string;
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

export function createColorPicker(deps: {
  events: EventBus;
  sessionId: () => string;
}): ColorPicker {
  const { events, sessionId } = deps;
  let state: ColorPickerState = Object.freeze({
    foreground: Object.freeze({ r: 0, g: 0, b: 0, a: 1 }),
    background: Object.freeze({ r: 1, g: 1, b: 1, a: 1 }),
  });

  function publish(): void {
    events.publish("design-editing.color.changed", {
      sessionId: sessionId(),
      foreground: state.foreground,
      background: state.background,
    });
  }

  return {
    getState() {
      return state;
    },

    setForeground(color) {
      state = Object.freeze({
        ...state,
        foreground: Object.freeze({
          r: clamp01(color.r),
          g: clamp01(color.g),
          b: clamp01(color.b),
          a: clamp01(color.a),
        }),
      });
      publish();
      return state;
    },

    setBackground(color) {
      state = Object.freeze({
        ...state,
        background: Object.freeze({
          r: clamp01(color.r),
          g: clamp01(color.g),
          b: clamp01(color.b),
          a: clamp01(color.a),
        }),
      });
      publish();
      return state;
    },

    swap() {
      state = Object.freeze({
        foreground: state.background,
        background: state.foreground,
        ...(state.eyedropperSample !== undefined
          ? { eyedropperSample: state.eyedropperSample }
          : {}),
      });
      publish();
      return state;
    },

    sample(color) {
      const sampled = Object.freeze({
        r: clamp01(color.r),
        g: clamp01(color.g),
        b: clamp01(color.b),
        a: clamp01(color.a),
      });
      state = Object.freeze({
        ...state,
        foreground: sampled,
        eyedropperSample: sampled,
      });
      publish();
      return state;
    },

    fromHex(hex) {
      const h = hex.replace("#", "").trim();
      const full =
        h.length === 3
          ? h
              .split("")
              .map((c) => c + c)
              .join("")
          : h;
      if (full.length !== 6 && full.length !== 8) {
        throw new Error(`Invalid hex color: ${hex}`);
      }
      const r = parseInt(full.slice(0, 2), 16) / 255;
      const g = parseInt(full.slice(2, 4), 16) / 255;
      const b = parseInt(full.slice(4, 6), 16) / 255;
      const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
      return Object.freeze({ r, g, b, a });
    },

    toHex(color) {
      const ch = (n: number) =>
        Math.round(clamp01(n) * 255)
          .toString(16)
          .padStart(2, "0");
      return `#${ch(color.r)}${ch(color.g)}${ch(color.b)}`;
    },
  };
}
