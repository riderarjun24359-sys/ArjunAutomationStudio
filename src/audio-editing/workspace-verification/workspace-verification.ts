import type { VerificationFinding, VerificationReport } from "../types.js";
import {
  AUDIO_EDITING_COMMAND_IDS,
  AUDIO_EDITING_PANEL_IDS,
  AUDIO_EDITING_RELEASE_FLAG,
  AUDIO_EDITING_VERSION,
} from "../types.js";

export interface VerifiableAudioWorkspace {
  readonly version: string;
  readonly lifecycle: string;
  readonly kernel: {
    featureFlags: { isEnabled(key: string): boolean };
    health: { listComponents(): readonly string[] };
    services: { has(id: string): boolean };
  };
  readonly shell: {
    panels: {
      get(workspaceId: string, panelId: string): unknown;
    };
    commands: { get(id: string): unknown };
  };
  listSessionWorkspaceId?(): string | undefined;
}

export interface WorkspaceVerification {
  verify(workspace: VerifiableAudioWorkspace): VerificationReport;
}

export function createWorkspaceVerification(): WorkspaceVerification {
  return {
    verify(workspace) {
      const findings: VerificationFinding[] = [];
      let n = 0;
      const add = (
        severity: VerificationFinding["severity"],
        message: string,
      ): void => {
        findings.push(
          Object.freeze({ id: `av-${++n}`, severity, message }),
        );
      };

      if (workspace.version !== AUDIO_EDITING_VERSION) {
        add("error", `Expected version ${AUDIO_EDITING_VERSION}`);
      }
      if (workspace.lifecycle !== "booted") {
        add("warn", `Lifecycle is ${workspace.lifecycle}, expected booted`);
      }
      if (!workspace.kernel.featureFlags.isEnabled(AUDIO_EDITING_RELEASE_FLAG)) {
        add("error", `Feature flag ${AUDIO_EDITING_RELEASE_FLAG} disabled`);
      }
      if (!workspace.kernel.health.listComponents().includes("audio-editing")) {
        add("error", "Health component audio-editing missing");
      }
      for (const cmd of Object.values(AUDIO_EDITING_COMMAND_IDS)) {
        if (!workspace.shell.commands.get(cmd)) {
          add("warn", `Command not registered: ${cmd}`);
        }
      }
      const wsId = workspace.listSessionWorkspaceId?.();
      if (wsId) {
        for (const panelId of Object.values(AUDIO_EDITING_PANEL_IDS)) {
          if (!workspace.shell.panels.get(wsId, panelId)) {
            add("warn", `Panel not registered: ${panelId}`);
          }
        }
      }

      const ok = !findings.some((f) => f.severity === "error");
      return Object.freeze({
        ok,
        findings: Object.freeze(findings),
        checkedAt: new Date(),
      });
    },
  };
}
