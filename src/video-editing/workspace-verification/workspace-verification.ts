import type { StudioKernel } from "../../kernel/studio-kernel.js";
import type { StudioShell } from "../../workspace/studio-shell.js";
import type { TimelineWorkspace } from "../timeline-workspace/timeline-workspace.js";
import type { MediaBin } from "../media-bin/media-bin.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";
import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
  VIDEO_EDITING_RELEASE_FLAG,
  type VerificationFinding,
  type VerificationReport,
  type VideoEditingLifecycle,
} from "../types.js";

/** Minimal surface required for workspace verification (avoids circular imports). */
export interface VerifiableEditingWorkspace {
  readonly lifecycle: VideoEditingLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly timelineWorkspace: TimelineWorkspace;
  readonly mediaBin: MediaBin;
  readonly undoRedo: UndoRedoStack;
}

/**
 * Workspace Verification — boots + invariant checks for editing workspace.
 */
export interface WorkspaceVerification {
  verify(workspace: VerifiableEditingWorkspace): VerificationReport;
}

export function createWorkspaceVerification(): WorkspaceVerification {
  return {
    verify(workspace) {
      const findings: VerificationFinding[] = [];
      const checkedAt = new Date();

      function check(id: string, ok: boolean, message: string): void {
        findings.push(Object.freeze({ id, ok, message }));
      }

      check(
        "lifecycle-booted",
        workspace.lifecycle === "booted",
        `lifecycle=${workspace.lifecycle}`,
      );

      check(
        "feature-flag",
        workspace.kernel.featureFlags.isEnabled("video-editing.workspace"),
        "feature flag video-editing.workspace enabled",
      );

      check(
        "feature-flag-v2",
        workspace.kernel.featureFlags.isEnabled("video-editing.workspace.v2"),
        "feature flag video-editing.workspace.v2 enabled",
      );

      check(
        "feature-flag-release-0.1",
        workspace.kernel.featureFlags.isEnabled(VIDEO_EDITING_RELEASE_FLAG),
        `feature flag ${VIDEO_EDITING_RELEASE_FLAG} enabled`,
      );

      const session = workspace.timelineWorkspace.getSession();
      check(
        "session-open",
        session !== undefined,
        session
          ? `session ${session.sessionId}`
          : "no open timeline session",
      );

      const shell = workspace.shell;
      const workspaceId = session?.workspaceId ?? "";
      for (const panelId of Object.values(VIDEO_EDITING_PANEL_IDS)) {
        const panel = shell.panels.get(workspaceId, panelId);
        check(
          `panel-${panelId}`,
          panel !== undefined && panel.state === "open",
          panel
            ? `panel ${panelId} state=${panel.state}`
            : `panel ${panelId} missing`,
        );
      }

      for (const commandId of Object.values(VIDEO_EDITING_COMMAND_IDS)) {
        check(
          `command-${commandId}`,
          shell.commands.get(commandId) !== undefined,
          `command ${commandId} registered`,
        );
      }

      check(
        "health-probe",
        workspace.kernel.health.listComponents().includes("video-editing"),
        "video-editing health probe registered",
      );

      check(
        "module-registered",
        workspace.kernel.modules.list().some((m) =>
          m.capabilities.some((c) => c.id === "video-editing-workspace"),
        ),
        "video-editing-workspace capability present",
      );

      check(
        "undo-stack",
        typeof workspace.undoRedo.canUndo === "function",
        "undo/redo stack available",
      );

      check(
        "media-bin",
        typeof workspace.mediaBin.list === "function",
        "media bin available",
      );

      const ok = findings.every((f) => f.ok);
      return Object.freeze({
        ok,
        findings: Object.freeze(findings),
        checkedAt,
      });
    },
  };
}
