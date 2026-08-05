import type { StudioShell } from "../../workspace/studio-shell.js";
import { VIDEO_EDITING_COMMAND_IDS } from "../types.js";

export interface ShortcutBindingSpec {
  readonly id: string;
  readonly chord: string;
  readonly commandId: string;
}

/**
 * Keyboard-first editing — registers default + custom shortcuts via shell engine.
 */
export interface KeyboardEditing {
  defaultBindings(): readonly ShortcutBindingSpec[];
  applyDefaults(shell: StudioShell): number;
  bindCustom(
    shell: StudioShell,
    binding: ShortcutBindingSpec,
  ): void;
  listBound(shell: StudioShell): readonly ShortcutBindingSpec[];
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
]);

export function createKeyboardEditing(): KeyboardEditing {
  return {
    defaultBindings() {
      return DEFAULTS;
    },

    applyDefaults(shell) {
      let n = 0;
      for (const s of DEFAULTS) {
        if (!shell.shortcuts.get(s.id)) {
          shell.shortcuts.bind(s);
          n += 1;
        }
      }
      return n;
    },

    bindCustom(shell, binding) {
      if (shell.shortcuts.get(binding.id)) {
        shell.shortcuts.unbind(binding.id);
      }
      shell.shortcuts.bind(binding);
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
  };
}
