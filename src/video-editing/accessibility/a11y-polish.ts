import type { StudioShell } from "../../workspace/studio-shell.js";
import { VIDEO_EDITING_PANEL_IDS } from "../types.js";

export type AnnouncementPriority = "polite" | "assertive";

export interface A11yAnnouncement {
  readonly id: string;
  readonly message: string;
  readonly priority: AnnouncementPriority;
  readonly at: Date;
  readonly op?: string;
}

/**
 * Accessibility polish — announcement coverage, high contrast, focus helpers.
 */
export interface A11yPolish {
  announce(
    shell: StudioShell,
    message: string,
    priority?: AnnouncementPriority,
    op?: string,
  ): A11yAnnouncement;
  /** Announce a named editing op with consistent phrasing. */
  announceOp(
    shell: StudioShell,
    op: string,
    detail?: string,
    priority?: AnnouncementPriority,
  ): A11yAnnouncement;
  ensureHighContrast(shell: StudioShell, workspaceId: string): void;
  ensureFocusOrder(shell: StudioShell, workspaceId: string): void;
  focusPanel(
    shell: StudioShell,
    workspaceId: string,
    panelId: string,
  ): void;
  listAnnouncements(): readonly A11yAnnouncement[];
  clear(): void;
  /** Coverage map of ops that have announce helpers. */
  coveredOps(): readonly string[];
}

const COVERED_OPS = Object.freeze([
  "split",
  "ripple-delete",
  "undo",
  "redo",
  "autosave",
  "slip",
  "slide",
  "roll",
  "link",
  "unlink",
  "marker",
  "snap",
  "frame-step",
  "loop",
  "fullscreen",
  "mute",
  "solo",
  "checkpoint",
  "restore",
  "session-open",
  "feedback",
  "bulk-place",
  "asset-load",
  "cache-evict",
  "error-recovered",
]);

export function createA11yPolish(): A11yPolish {
  const announcements: A11yAnnouncement[] = [];
  let seq = 0;

  return {
    announce(shell, message, priority = "polite", op) {
      shell.accessibility.announce(message, priority);
      const entry: A11yAnnouncement = Object.freeze({
        id: `a11y-${++seq}`,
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
      if (!shell.theme.get("ve-high-contrast")) {
        shell.theme.register({
          id: "ve-high-contrast",
          name: "Video Editing High Contrast",
          base: "high-contrast",
          tokens: {
            "bg.canvas": "#000000",
            "fg.primary": "#FFFFFF",
            "accent.edit": "#FFFF00",
            "track.border": "#FFFFFF",
          },
        });
      }
      shell.theme.setActive("ve-high-contrast");
    },

    ensureFocusOrder(shell, workspaceId) {
      shell.accessibility.setFocusOrder(workspaceId, [
        VIDEO_EDITING_PANEL_IDS.mediaBin,
        VIDEO_EDITING_PANEL_IDS.preview,
        VIDEO_EDITING_PANEL_IDS.timeline,
        VIDEO_EDITING_PANEL_IDS.inspector,
      ]);
    },

    focusPanel(shell, workspaceId, panelId) {
      shell.panels.focus(workspaceId, panelId);
      this.announce(shell, `Focused ${panelId}`, "polite", "focus");
    },

    listAnnouncements() {
      return Object.freeze([...announcements]);
    },

    clear() {
      announcements.length = 0;
    },

    coveredOps() {
      return COVERED_OPS;
    },
  };
}
