import type { StudioShell } from "../../workspace/studio-shell.js";
import { DESIGN_EDITING_PANEL_IDS } from "../types.js";

export type AnnouncementPriority = "polite" | "assertive";

export interface A11yAnnouncement {
  readonly id: string;
  readonly message: string;
  readonly priority: AnnouncementPriority;
  readonly at: Date;
  readonly op?: string;
}

export interface DesignA11y {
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
  "select-tool",
  "pen",
  "pencil",
  "brush",
  "eraser",
  "text",
  "shape",
  "align",
  "group",
  "ungroup",
  "boolean",
  "undo",
  "redo",
  "autosave",
  "export",
  "restore",
  "template",
  "session-open",
]);

export function createDesignA11y(): DesignA11y {
  const announcements: A11yAnnouncement[] = [];
  let seq = 0;

  return {
    announce(shell, message, priority = "polite", op) {
      shell.accessibility.announce(message, priority);
      const entry: A11yAnnouncement = Object.freeze({
        id: `design-a11y-${++seq}`,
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
      if (!shell.theme.get("de-high-contrast")) {
        shell.theme.register({
          id: "de-high-contrast",
          name: "Design Editing High Contrast",
          base: "high-contrast",
          tokens: {
            "bg.canvas": "#0A0A0A",
            "fg.primary": "#F5F5F5",
            "accent.edit": "#4FC3F7",
            "guide.line": "#FFEB3B",
            "artboard.border": "#FFFFFF",
          },
        });
      }
      shell.theme.setActive("de-high-contrast");
    },

    ensureFocusOrder(shell, workspaceId) {
      shell.accessibility.setFocusOrder(workspaceId, [
        DESIGN_EDITING_PANEL_IDS.pages,
        DESIGN_EDITING_PANEL_IDS.layers,
        DESIGN_EDITING_PANEL_IDS.canvas,
        DESIGN_EDITING_PANEL_IDS.assets,
        DESIGN_EDITING_PANEL_IDS.components,
        DESIGN_EDITING_PANEL_IDS.inspector,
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
