import type { StudioShell } from "../../workspace/studio-shell.js";
import { AUDIO_EDITING_PANEL_IDS } from "../types.js";

export type AnnouncementPriority = "polite" | "assertive";

export interface A11yAnnouncement {
  readonly id: string;
  readonly message: string;
  readonly priority: AnnouncementPriority;
  readonly at: Date;
  readonly op?: string;
}

export interface AudioA11y {
  announce(
    shell: StudioShell,
    message: string,
    priority?: AnnouncementPriority,
    op?: string,
  ): A11yAnnouncement;
  announceOp(
    shell: StudioShell,
    op: string,
    detail?: string,
    priority?: AnnouncementPriority,
  ): A11yAnnouncement;
  ensureHighContrast(shell: StudioShell, workspaceId: string): void;
  ensureFocusOrder(shell: StudioShell, workspaceId: string): void;
  listAnnouncements(): readonly A11yAnnouncement[];
  coveredOps(): readonly string[];
}

const COVERED_OPS = Object.freeze([
  "trim",
  "split",
  "fade-in",
  "fade-out",
  "crossfade",
  "clip-gain",
  "silence",
  "mute",
  "solo",
  "record-start",
  "record-stop",
  "undo",
  "redo",
  "autosave",
  "export",
  "normalize",
  "restore",
  "session-open",
]);

export function createAudioA11y(): AudioA11y {
  const announcements: A11yAnnouncement[] = [];
  let seq = 0;

  return {
    announce(shell, message, priority = "polite", op) {
      shell.accessibility.announce(message, priority);
      const entry: A11yAnnouncement = Object.freeze({
        id: `audio-a11y-${++seq}`,
        message,
        priority,
        at: new Date(),
        ...(op !== undefined ? { op } : {}),
      });
      announcements.push(entry);
      return entry;
    },

    announceOp(shell, op, detail, priority = "polite") {
      const message = detail ? `${op}: ${detail}` : op;
      return this.announce(shell, message, priority, op);
    },

    ensureHighContrast(shell, workspaceId) {
      void workspaceId;
      shell.accessibility.setPreference("highContrast", true);
      shell.accessibility.setPreference("keyboardNavigation", true);
      shell.accessibility.setPreference("screenReaderHints", true);
      if (!shell.theme.get("ae-high-contrast")) {
        shell.theme.register({
          id: "ae-high-contrast",
          name: "Audio Editing High Contrast",
          base: "high-contrast",
          tokens: {
            "bg.canvas": "#0A0A0A",
            "fg.primary": "#F5F5F5",
            "accent.edit": "#FFD700",
            "track.border": "#FFFFFF",
          },
        });
      }
      shell.theme.setActive("ae-high-contrast");
    },

    ensureFocusOrder(shell, workspaceId) {
      shell.accessibility.setFocusOrder(workspaceId, [
        AUDIO_EDITING_PANEL_IDS.mediaBin,
        AUDIO_EDITING_PANEL_IDS.timeline,
        AUDIO_EDITING_PANEL_IDS.mixer,
        AUDIO_EDITING_PANEL_IDS.effects,
        AUDIO_EDITING_PANEL_IDS.inspector,
      ]);
    },

    listAnnouncements() {
      return Object.freeze([...announcements]);
    },

    coveredOps() {
      return COVERED_OPS;
    },
  };
}
