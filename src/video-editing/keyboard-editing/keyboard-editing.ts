import type { StudioShell } from "../../workspace/studio-shell.js";
import { normalizeChord } from "../../workspace/keyboard-shortcut-engine/keyboard-shortcut-engine.js";
import { VIDEO_EDITING_COMMAND_IDS } from "../types.js";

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
  readonly errors: readonly string[];
}

/**
 * Keyboard-first editing — defaults, conflict detection, custom validation.
 */
export interface KeyboardEditing {
  defaultBindings(): readonly ShortcutBindingSpec[];
  /** Human-readable defaults documentation lines. */
  defaultsDocumentation(): readonly string[];
  applyDefaults(shell: StudioShell): number;
  bindCustom(
    shell: StudioShell,
    binding: ShortcutBindingSpec,
  ): void;
  listBound(shell: StudioShell): readonly ShortcutBindingSpec[];
  detectConflicts(
    bindings?: readonly ShortcutBindingSpec[],
  ): readonly ShortcutConflict[];
  validateCustom(binding: ShortcutBindingSpec): ShortcutValidationResult;
}

const DEFAULTS: readonly ShortcutBindingSpec[] = Object.freeze([
  {
    id: "ve.split",
    chord: "Ctrl+B",
    commandId: VIDEO_EDITING_COMMAND_IDS.split,
  },
  {
    id: "ve.ripple",
    chord: "Shift+Delete",
    commandId: VIDEO_EDITING_COMMAND_IDS.rippleDelete,
  },
  {
    id: "ve.undo",
    chord: "Ctrl+Z",
    commandId: VIDEO_EDITING_COMMAND_IDS.undo,
  },
  {
    id: "ve.redo",
    chord: "Ctrl+Shift+Z",
    commandId: VIDEO_EDITING_COMMAND_IDS.redo,
  },
  {
    id: "ve.play",
    chord: "Space",
    commandId: VIDEO_EDITING_COMMAND_IDS.playPause,
  },
  {
    id: "ve.slip",
    chord: "Ctrl+Alt+Y",
    commandId: VIDEO_EDITING_COMMAND_IDS.slip,
  },
  {
    id: "ve.slide",
    chord: "Ctrl+Alt+U",
    commandId: VIDEO_EDITING_COMMAND_IDS.slide,
  },
  {
    id: "ve.roll",
    chord: "Ctrl+Alt+R",
    commandId: VIDEO_EDITING_COMMAND_IDS.roll,
  },
  {
    id: "ve.link",
    chord: "Ctrl+L",
    commandId: VIDEO_EDITING_COMMAND_IDS.linkClips,
  },
  {
    id: "ve.unlink",
    chord: "Ctrl+Shift+L",
    commandId: VIDEO_EDITING_COMMAND_IDS.unlinkClips,
  },
  {
    id: "ve.marker",
    chord: "M",
    commandId: VIDEO_EDITING_COMMAND_IDS.addMarker,
  },
  {
    id: "ve.snap",
    chord: "S",
    commandId: VIDEO_EDITING_COMMAND_IDS.toggleSnap,
  },
  {
    id: "ve.frame-fwd",
    chord: "Right",
    commandId: VIDEO_EDITING_COMMAND_IDS.stepFrameForward,
  },
  {
    id: "ve.frame-back",
    chord: "Left",
    commandId: VIDEO_EDITING_COMMAND_IDS.stepFrameBackward,
  },
  {
    id: "ve.loop",
    chord: "Ctrl+Alt+L",
    commandId: VIDEO_EDITING_COMMAND_IDS.toggleLoop,
  },
  {
    id: "ve.fullscreen",
    chord: "Ctrl+Shift+F",
    commandId: VIDEO_EDITING_COMMAND_IDS.toggleFullscreen,
  },
  {
    id: "ve.mute",
    chord: "Shift+M",
    commandId: VIDEO_EDITING_COMMAND_IDS.toggleMute,
  },
  {
    id: "ve.solo",
    chord: "Shift+S",
    commandId: VIDEO_EDITING_COMMAND_IDS.toggleSolo,
  },
  {
    id: "ve.checkpoint",
    chord: "Ctrl+Alt+S",
    commandId: VIDEO_EDITING_COMMAND_IDS.crashCheckpoint,
  },
  {
    id: "ve.autosave",
    chord: "Ctrl+S",
    commandId: VIDEO_EDITING_COMMAND_IDS.autosaveNow,
  },
  {
    id: "ve.feedback",
    chord: "Ctrl+Shift+F1",
    commandId: VIDEO_EDITING_COMMAND_IDS.submitFeedback,
  },
]);

function detectConflictsIn(
  bindings: readonly ShortcutBindingSpec[],
): ShortcutConflict[] {
  const byChord = new Map<string, string[]>();
  for (const b of bindings) {
    let chord: string;
    try {
      chord = normalizeChord(b.chord);
    } catch {
      continue;
    }
    const list = byChord.get(chord) ?? [];
    list.push(b.id);
    byChord.set(chord, list);
  }
  const conflicts: ShortcutConflict[] = [];
  for (const [chord, ids] of byChord) {
    if (ids.length > 1) {
      conflicts.push(
        Object.freeze({
          chord,
          bindingIds: Object.freeze([...ids]),
        }),
      );
    }
  }
  return conflicts;
}

export function createKeyboardEditing(): KeyboardEditing {
  return {
    defaultBindings() {
      return DEFAULTS;
    },

    defaultsDocumentation() {
      return Object.freeze(
        DEFAULTS.map(
          (b) => `${b.chord.padEnd(18)} → ${b.commandId} (${b.id})`,
        ),
      );
    },

    applyDefaults(shell) {
      let n = 0;
      for (const s of DEFAULTS) {
        if (!shell.shortcuts.get(s.id)) {
          try {
            shell.shortcuts.bind(s);
            n += 1;
          } catch {
            // Chord may already be used by shell defaults — skip
          }
        }
      }
      return n;
    },

    bindCustom(shell, binding) {
      const validation = this.validateCustom(binding);
      if (!validation.ok) {
        throw new Error(validation.errors.join("; "));
      }
      const conflicts = detectConflictsIn([
        ...this.listBound(shell).filter((b) => b.id !== binding.id),
        binding,
      ]);
      if (conflicts.length > 0) {
        throw new Error(
          `Shortcut conflict on ${conflicts[0]!.chord}: ${conflicts[0]!.bindingIds.join(", ")}`,
        );
      }
      if (shell.shortcuts.get(binding.id)) {
        shell.shortcuts.unbind(binding.id);
      }
      // Also unbind any existing binding that uses this chord
      const chord = validation.normalizedChord!;
      for (const existing of shell.shortcuts.list()) {
        if (
          existing.id !== binding.id &&
          normalizeChord(existing.chord) === chord
        ) {
          shell.shortcuts.unbind(existing.id);
        }
      }
      shell.shortcuts.bind({
        ...binding,
        chord: validation.normalizedChord!,
      });
    },

    listBound(shell) {
      const out: ShortcutBindingSpec[] = [];
      for (const s of DEFAULTS) {
        const existing = shell.shortcuts.get(s.id);
        if (existing) {
          out.push({
            id: existing.id,
            chord: existing.chord,
            commandId: existing.commandId,
          });
        }
      }
      return Object.freeze(out);
    },

    detectConflicts(bindings) {
      return Object.freeze(detectConflictsIn(bindings ?? DEFAULTS));
    },

    validateCustom(binding) {
      const errors: string[] = [];
      if (!binding.id || binding.id.trim().length === 0) {
        errors.push("Binding id is required");
      }
      if (!binding.commandId.startsWith("video-editing.")) {
        errors.push("commandId must be a video-editing.* command");
      }
      const known = new Set(Object.values(VIDEO_EDITING_COMMAND_IDS));
      if (!known.has(binding.commandId as (typeof VIDEO_EDITING_COMMAND_IDS)[keyof typeof VIDEO_EDITING_COMMAND_IDS])) {
        errors.push(`Unknown commandId: ${binding.commandId}`);
      }
      let normalizedChord: string | undefined;
      try {
        normalizedChord = normalizeChord(binding.chord);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
      return Object.freeze({
        ok: errors.length === 0,
        ...(normalizedChord !== undefined ? { normalizedChord } : {}),
        errors: Object.freeze(errors),
      });
    },
  };
}
