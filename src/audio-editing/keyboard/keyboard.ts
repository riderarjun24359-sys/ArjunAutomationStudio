import type { StudioShell } from "../../workspace/studio-shell.js";
import { AUDIO_EDITING_COMMAND_IDS } from "../types.js";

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

export interface AudioKeyboard {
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
    id: "ae.split",
    chord: "Ctrl+B",
    commandId: AUDIO_EDITING_COMMAND_IDS.split,
  }),
  Object.freeze({
    id: "ae.undo",
    chord: "Ctrl+Z",
    commandId: AUDIO_EDITING_COMMAND_IDS.undo,
  }),
  Object.freeze({
    id: "ae.redo",
    chord: "Ctrl+Shift+Z",
    commandId: AUDIO_EDITING_COMMAND_IDS.redo,
  }),
  Object.freeze({
    id: "ae.mute",
    chord: "Shift+M",
    commandId: AUDIO_EDITING_COMMAND_IDS.mute,
  }),
  Object.freeze({
    id: "ae.solo",
    chord: "Shift+S",
    commandId: AUDIO_EDITING_COMMAND_IDS.solo,
  }),
  Object.freeze({
    id: "ae.record",
    chord: "R",
    commandId: AUDIO_EDITING_COMMAND_IDS.recordStart,
  }),
  Object.freeze({
    id: "ae.autosave",
    chord: "Ctrl+Alt+S",
    commandId: AUDIO_EDITING_COMMAND_IDS.autosaveNow,
  }),
  Object.freeze({
    id: "ae.fade-in",
    chord: "Ctrl+Shift+I",
    commandId: AUDIO_EDITING_COMMAND_IDS.fadeIn,
  }),
  Object.freeze({
    id: "ae.fade-out",
    chord: "Ctrl+Shift+O",
    commandId: AUDIO_EDITING_COMMAND_IDS.fadeOut,
  }),
  Object.freeze({
    id: "ae.normalize",
    chord: "Ctrl+Shift+N",
    commandId: AUDIO_EDITING_COMMAND_IDS.normalize,
  }),
]);

export function createAudioKeyboard(): AudioKeyboard {
  const commandIds = new Set<string>(Object.values(AUDIO_EDITING_COMMAND_IDS));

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
      const normalized = normalizeChord(spec.chord);
      if (!normalized) {
        return { ok: false, reason: "Empty chord" };
      }
      if (!commandIds.has(spec.commandId)) {
        return { ok: false, reason: `Unknown command: ${spec.commandId}` };
      }
      return { ok: true, normalizedChord: normalized };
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
