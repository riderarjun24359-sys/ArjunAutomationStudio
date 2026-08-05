import type { StudioShell } from "../../workspace/studio-shell.js";
import { DESIGN_EDITING_COMMAND_IDS } from "../types.js";

export interface ShortcutBindingSpec {
  readonly id: string;
  readonly chord: string;
  readonly commandId: string;
}

export interface ShortcutConflict {
  readonly chord: string;
  readonly bindingIds: readonly string[];
}

export interface ShortcutValidationResult {
  readonly ok: boolean;
  readonly normalizedChord?: string;
  readonly reason?: string;
}

export interface DesignKeyboard {
  defaults(): readonly ShortcutBindingSpec[];
  detectConflicts(): readonly ShortcutConflict[];
  validateCustom(spec: ShortcutBindingSpec): ShortcutValidationResult;
  applyDefaults(shell: StudioShell): number;
  defaultsDocumentation(): readonly string[];
}

function normalizeChord(chord: string): string {
  return chord
    .split("+")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)
    .join("+");
}

const DEFAULTS: readonly ShortcutBindingSpec[] = Object.freeze([
  Object.freeze({
    id: "de.undo",
    chord: "Ctrl+Z",
    commandId: DESIGN_EDITING_COMMAND_IDS.undo,
  }),
  Object.freeze({
    id: "de.redo",
    chord: "Ctrl+Shift+Z",
    commandId: DESIGN_EDITING_COMMAND_IDS.redo,
  }),
  Object.freeze({
    id: "de.pen",
    chord: "P",
    commandId: DESIGN_EDITING_COMMAND_IDS.penTool,
  }),
  Object.freeze({
    id: "de.pencil",
    chord: "N",
    commandId: DESIGN_EDITING_COMMAND_IDS.pencilTool,
  }),
  Object.freeze({
    id: "de.brush",
    chord: "B",
    commandId: DESIGN_EDITING_COMMAND_IDS.brushTool,
  }),
  Object.freeze({
    id: "de.eraser",
    chord: "E",
    commandId: DESIGN_EDITING_COMMAND_IDS.eraserTool,
  }),
  Object.freeze({
    id: "de.text",
    chord: "T",
    commandId: DESIGN_EDITING_COMMAND_IDS.textTool,
  }),
  Object.freeze({
    id: "de.group",
    chord: "Ctrl+G",
    commandId: DESIGN_EDITING_COMMAND_IDS.group,
  }),
  Object.freeze({
    id: "de.ungroup",
    chord: "Ctrl+Shift+G",
    commandId: DESIGN_EDITING_COMMAND_IDS.ungroup,
  }),
  Object.freeze({
    id: "de.autosave",
    chord: "Ctrl+Alt+S",
    commandId: DESIGN_EDITING_COMMAND_IDS.autosaveNow,
  }),
  Object.freeze({
    id: "de.export-svg",
    chord: "Ctrl+Shift+E",
    commandId: DESIGN_EDITING_COMMAND_IDS.exportSvg,
  }),
]);

export function createDesignKeyboard(): DesignKeyboard {
  const commandIds = new Set<string>(Object.values(DESIGN_EDITING_COMMAND_IDS));

  return {
    defaults() {
      return DEFAULTS;
    },

    detectConflicts() {
      const byChord = new Map<string, string[]>();
      for (const b of DEFAULTS) {
        const key = normalizeChord(b.chord);
        const list = byChord.get(key) ?? [];
        list.push(b.id);
        byChord.set(key, list);
      }
      const conflicts: ShortcutConflict[] = [];
      for (const [chord, bindingIds] of byChord) {
        if (bindingIds.length > 1) {
          conflicts.push(
            Object.freeze({
              chord,
              bindingIds: Object.freeze(bindingIds),
            }),
          );
        }
      }
      return Object.freeze(conflicts);
    },

    validateCustom(spec) {
      const chord = normalizeChord(spec.chord);
      if (!chord) {
        return { ok: false, reason: "Empty chord" };
      }
      if (!commandIds.has(spec.commandId)) {
        return { ok: false, reason: "Unknown command" };
      }
      return { ok: true, normalizedChord: chord };
    },

    applyDefaults(shell) {
      let bound = 0;
      for (const b of DEFAULTS) {
        if (!shell.shortcuts.get(b.id) && shell.commands.get(b.commandId)) {
          try {
            shell.shortcuts.bind(b);
            bound += 1;
          } catch {
            // chord may collide with another workspace — skip
          }
        }
      }
      return bound;
    },

    defaultsDocumentation() {
      return Object.freeze(
        DEFAULTS.map((b) => `${b.chord} → ${b.commandId} (${b.id})`),
      );
    },
  };
}
