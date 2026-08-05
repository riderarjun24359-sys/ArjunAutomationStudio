import type { CommandPalette } from "../../workspace/command-palette/command-palette.js";
import type { KeyboardShortcutEngine } from "../../workspace/keyboard-shortcut-engine/keyboard-shortcut-engine.js";

/**
 * 7. Unified Keyboard Shortcuts — single engine bound to unified commands.
 */
export interface UnifiedShortcuts {
  readonly underlying: KeyboardShortcutEngine;
  bind: KeyboardShortcutEngine["bind"];
  unbind: KeyboardShortcutEngine["unbind"];
  list: KeyboardShortcutEngine["list"];
  resolve: KeyboardShortcutEngine["resolve"];
  handle: KeyboardShortcutEngine["handle"];
  isCanonical(engine: KeyboardShortcutEngine): boolean;
  /** Chords that collide (same normalized chord, different bindings) */
  chordCollisions(): readonly string[];
  /** Bindings whose commandId is missing from the palette */
  orphanBindings(commands: CommandPalette): readonly string[];
}

export function createUnifiedShortcuts(
  shortcuts: KeyboardShortcutEngine,
): UnifiedShortcuts {
  return {
    underlying: shortcuts,
    bind: (b) => shortcuts.bind(b),
    unbind: (id) => shortcuts.unbind(id),
    list: () => shortcuts.list(),
    resolve: (k) => shortcuts.resolve(k),
    handle: (k) => shortcuts.handle(k),
    isCanonical: (engine) => engine === shortcuts,
    chordCollisions() {
      const seen = new Map<string, string>();
      const collisions: string[] = [];
      for (const b of shortcuts.list()) {
        const chord = shortcuts.normalizeChord(b.chord);
        const prev = seen.get(chord);
        if (prev && prev !== b.id) {
          collisions.push(chord);
        } else {
          seen.set(chord, b.id);
        }
      }
      return Object.freeze([...new Set(collisions)]);
    },
    orphanBindings(commands) {
      return Object.freeze(
        shortcuts
          .list()
          .filter((b) => !commands.get(b.commandId))
          .map((b) => b.id),
      );
    },
  };
}
