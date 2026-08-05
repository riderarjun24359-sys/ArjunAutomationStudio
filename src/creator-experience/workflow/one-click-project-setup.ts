import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface ProjectSetupResult {
  readonly projectId: string;
  readonly name: string;
  readonly foldersCreated: readonly string[];
  readonly checklistId: string;
  readonly templateId?: string;
}

export interface OneClickProjectSetup {
  readonly moduleId: typeof CEX_MODULE_IDS.oneClickProjectSetup;
  setup(input: {
    name: string;
    templateId?: string;
    workspaceKinds?: readonly ("video" | "audio" | "design")[];
  }): { result: ProjectSetupResult; action: ExperienceAction };
  lastSetup(): ProjectSetupResult | undefined;
}

let seq = 0;

export function createOneClickProjectSetup(deps: {
  events: EventBus;
}): OneClickProjectSetup {
  let last: ProjectSetupResult | undefined;

  return {
    moduleId: CEX_MODULE_IDS.oneClickProjectSetup,
    setup(input) {
      seq += 1;
      const projectId = `proj-${seq}-${Date.now().toString(36)}`;
      const folders = Object.freeze([
        "01-raw",
        "02-working",
        "03-exports",
        "04-refs",
      ]);
      const result: ProjectSetupResult = {
        projectId,
        name: input.name.trim() || "Untitled Project",
        foldersCreated: folders,
        checklistId: `chk-${projectId}`,
        ...(input.templateId ? { templateId: input.templateId } : {}),
      };
      last = result;
      deps.events.publish("creator-experience.project.setup", {
        projectId,
        folders: folders.length,
      });
      const action: ExperienceAction = {
        id: `setup-${projectId}`,
        kind: "setup_project",
        label: `One-click setup: ${result.name}`,
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.oneClickProjectSetup,
        estimatedClicksSaved: 12,
        createdAt: new Date(),
        payload: { projectId, templateId: input.templateId },
      };
      return { result, action };
    },
    lastSetup() {
      return last;
    },
  };
}
