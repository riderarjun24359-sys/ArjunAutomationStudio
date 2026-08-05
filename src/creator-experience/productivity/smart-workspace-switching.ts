import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export type WorkspaceKind = "video" | "audio" | "design";

export interface SmartWorkspaceSwitching {
  readonly moduleId: typeof CEX_MODULE_IDS.smartWorkspaceSwitching;
  recordVisit(kind: WorkspaceKind): void;
  suggestNext(): WorkspaceKind | undefined;
  switchTo(kind: WorkspaceKind): ExperienceAction;
  mru(): readonly WorkspaceKind[];
}

export function createSmartWorkspaceSwitching(deps: {
  events: EventBus;
}): SmartWorkspaceSwitching {
  const mruList: WorkspaceKind[] = [];

  return {
    moduleId: CEX_MODULE_IDS.smartWorkspaceSwitching,
    recordVisit(kind) {
      const i = mruList.indexOf(kind);
      if (i >= 0) mruList.splice(i, 1);
      mruList.unshift(kind);
    },
    suggestNext() {
      return mruList[1] ?? mruList[0];
    },
    switchTo(kind) {
      this.recordVisit(kind);
      deps.events.publish("creator-experience.workspace.switched", { kind });
      return {
        id: `ws-switch-${kind}`,
        kind: "switch_workspace",
        label: `Switch to ${kind}`,
        domain: "productivity",
        sourceModule: CEX_MODULE_IDS.smartWorkspaceSwitching,
        estimatedClicksSaved: 2,
        createdAt: new Date(),
        payload: { kind },
      };
    },
    mru() {
      return Object.freeze([...mruList]);
    },
  };
}
