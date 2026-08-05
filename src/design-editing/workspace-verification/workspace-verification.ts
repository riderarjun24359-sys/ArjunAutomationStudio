import type { VerificationFinding, VerificationReport } from "../types.js";
import {
  DESIGN_EDITING_COMMAND_IDS,
  DESIGN_EDITING_PANEL_IDS,
  DESIGN_EDITING_RELEASE_FLAG,
  DESIGN_EDITING_VERSION,
} from "../types.js";

export interface VerifiableDesignWorkspace {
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
  verify(workspace: VerifiableDesignWorkspace): VerificationReport;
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
          Object.freeze({ id: `dv-${++n}`, severity, message }),
        );
      };

      if (workspace.version !== DESIGN_EDITING_VERSION) {
        add("error", `Expected version ${DESIGN_EDITING_VERSION}`);
      }
      if (workspace.lifecycle !== "booted") {
        add("warn", `Lifecycle is ${workspace.lifecycle}, expected booted`);
      }
      if (
        !workspace.kernel.featureFlags.isEnabled(DESIGN_EDITING_RELEASE_FLAG)
      ) {
        add("error", `Feature flag ${DESIGN_EDITING_RELEASE_FLAG} disabled`);
      }
      if (!workspace.kernel.health.listComponents().includes("design-editing")) {
        add("error", "Health component design-editing missing");
      }
      for (const cmd of Object.values(DESIGN_EDITING_COMMAND_IDS)) {
        if (!workspace.shell.commands.get(cmd)) {
          add("warn", `Command not registered: ${cmd}`);
        }
      }
      const wsId = workspace.listSessionWorkspaceId?.();
      if (wsId) {
        for (const panelId of Object.values(DESIGN_EDITING_PANEL_IDS)) {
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
