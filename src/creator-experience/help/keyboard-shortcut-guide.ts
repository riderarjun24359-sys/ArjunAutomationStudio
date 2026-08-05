import { CEX_MODULE_IDS } from "../types.js";

export interface ShortcutEntry {
  readonly id: string;
  readonly chord: string;
  readonly action: string;
  readonly category: string;
}

export interface KeyboardShortcutGuide {
  readonly moduleId: typeof CEX_MODULE_IDS.keyboardShortcutGuide;
  list(category?: string): readonly ShortcutEntry[];
  search(query: string): readonly ShortcutEntry[];
}

const ENTRIES: readonly ShortcutEntry[] = Object.freeze([
  { id: "sc-cmd", chord: "Ctrl/Cmd+K", action: "Command search", category: "global" },
  { id: "sc-save", chord: "Ctrl/Cmd+S", action: "Save project", category: "global" },
  { id: "sc-undo", chord: "Ctrl/Cmd+Z", action: "Undo", category: "edit" },
  { id: "sc-redo", chord: "Ctrl/Cmd+Shift+Z", action: "Redo", category: "edit" },
  { id: "sc-ws-v", chord: "Ctrl/Cmd+1", action: "Video workspace", category: "workspace" },
  { id: "sc-ws-a", chord: "Ctrl/Cmd+2", action: "Audio workspace", category: "workspace" },
  { id: "sc-ws-d", chord: "Ctrl/Cmd+3", action: "Design workspace", category: "workspace" },
  { id: "sc-help", chord: "F1", action: "Open help", category: "help" },
  { id: "sc-recent", chord: "Ctrl/Cmd+R", action: "Recent work hub", category: "productivity" },
]);

export function createKeyboardShortcutGuide(): KeyboardShortcutGuide {
  return {
    moduleId: CEX_MODULE_IDS.keyboardShortcutGuide,
    list(category) {
      if (!category) return ENTRIES;
      return Object.freeze(ENTRIES.filter((e) => e.category === category));
    },
    search(query) {
      const q = query.trim().toLowerCase();
      if (!q) return ENTRIES;
      return Object.freeze(
        ENTRIES.filter(
          (e) =>
            e.action.toLowerCase().includes(q) ||
            e.chord.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q),
        ),
      );
    },
  };
}
