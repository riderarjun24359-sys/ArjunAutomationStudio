import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CommandPalette } from "../command-palette/command-palette.js";

export interface KeyModifiers {
  readonly ctrl?: boolean;
  readonly alt?: boolean;
  readonly shift?: boolean;
  readonly meta?: boolean;
}

export interface ShortcutBinding {
  readonly id: string;
  readonly chord: string;
  readonly commandId: string;
  readonly when?: string;
}

export interface Keystroke {
  readonly key: string;
  readonly ctrl?: boolean;
  readonly alt?: boolean;
  readonly shift?: boolean;
  readonly meta?: boolean;
}

export interface KeyboardShortcutEngine {
  bind(binding: ShortcutBinding): void;
  unbind(id: string): boolean;
  get(id: string): ShortcutBinding | undefined;
  list(): readonly ShortcutBinding[];
  resolve(keystroke: Keystroke): ShortcutBinding | undefined;
  handle(keystroke: Keystroke): Promise<ShortcutBinding | undefined>;
  normalizeChord(chord: string): string;
}

const MOD_ORDER = ["ctrl", "alt", "shift", "meta"] as const;

export function normalizeChord(chord: string): string {
  const parts = chord
    .split("+")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new Error("Empty shortcut chord");
  }
  const key = parts[parts.length - 1]!;
  const mods = new Set(parts.slice(0, -1));
  const ordered = MOD_ORDER.filter((m) => mods.has(m));
  for (const m of mods) {
    if (!MOD_ORDER.includes(m as (typeof MOD_ORDER)[number])) {
      throw new Error(`Unknown modifier in chord: ${m}`);
    }
  }
  return [...ordered, key].join("+");
}

function keystrokeToChord(keystroke: Keystroke): string {
  const parts: string[] = [];
  if (keystroke.ctrl) parts.push("ctrl");
  if (keystroke.alt) parts.push("alt");
  if (keystroke.shift) parts.push("shift");
  if (keystroke.meta) parts.push("meta");
  parts.push(keystroke.key.toLowerCase());
  return parts.join("+");
}

/**
 * Keyboard Shortcut Engine — bind chords to commands; invoke via palette.
 */
export function createKeyboardShortcutEngine(deps: {
  commands: CommandPalette;
  events: EventBus;
}): KeyboardShortcutEngine {
  const { commands, events } = deps;
  const byId = new Map<string, ShortcutBinding>();
  const byChord = new Map<string, string>();

  return {
    bind(binding) {
      const chord = normalizeChord(binding.chord);
      if (byId.has(binding.id)) {
        throw new Error(`Shortcut already bound: ${binding.id}`);
      }
      if (byChord.has(chord)) {
        throw new Error(`Chord already in use: ${chord}`);
      }
      if (!commands.get(binding.commandId)) {
        throw new Error(
          `Cannot bind shortcut to unknown command: ${binding.commandId}`,
        );
      }
      const normalized: ShortcutBinding = {
        ...binding,
        chord,
      };
      byId.set(binding.id, Object.freeze(normalized));
      byChord.set(chord, binding.id);
    },

    unbind(id) {
      const existing = byId.get(id);
      if (!existing) {
        return false;
      }
      byId.delete(id);
      byChord.delete(existing.chord);
      return true;
    },

    get(id) {
      return byId.get(id);
    },

    list() {
      return Object.freeze([...byId.values()]);
    },

    resolve(keystroke) {
      const chord = keystrokeToChord(keystroke);
      const id = byChord.get(chord);
      return id ? byId.get(id) : undefined;
    },

    async handle(keystroke) {
      const binding = this.resolve(keystroke);
      if (!binding) {
        return undefined;
      }
      await commands.execute(binding.commandId);
      events.publish("shortcut.invoked", {
        shortcutId: binding.id,
        commandId: binding.commandId,
      });
      return binding;
    },

    normalizeChord,
  };
}
