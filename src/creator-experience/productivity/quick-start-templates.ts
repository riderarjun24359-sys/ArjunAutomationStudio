import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface QuickStartTemplate {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly workspaceKind: "video" | "audio" | "design" | "unified";
  readonly clicksVsBlank: number;
}

export interface QuickStartTemplates {
  readonly moduleId: typeof CEX_MODULE_IDS.quickStartTemplates;
  list(): readonly QuickStartTemplate[];
  apply(templateId: string): ExperienceAction | undefined;
}

const TEMPLATES: readonly QuickStartTemplate[] = Object.freeze([
  {
    id: "qs-yt-16x9",
    name: "YouTube 16:9",
    description: "Timeline + titles track preconfigured.",
    workspaceKind: "video",
    clicksVsBlank: 6,
  },
  {
    id: "qs-podcast",
    name: "Podcast episode",
    description: "Host/guest tracks and loudness markers.",
    workspaceKind: "audio",
    clicksVsBlank: 5,
  },
  {
    id: "qs-social-post",
    name: "Social post set",
    description: "Artboards for feed and story sizes.",
    workspaceKind: "design",
    clicksVsBlank: 7,
  },
  {
    id: "qs-campaign",
    name: "Campaign pack",
    description: "Unified video + design starter.",
    workspaceKind: "unified",
    clicksVsBlank: 10,
  },
]);

export function createQuickStartTemplates(deps: {
  events: EventBus;
}): QuickStartTemplates {
  return {
    moduleId: CEX_MODULE_IDS.quickStartTemplates,
    list() {
      return TEMPLATES;
    },
    apply(templateId) {
      const t = TEMPLATES.find((x) => x.id === templateId);
      if (!t) return undefined;
      deps.events.publish("creator-experience.template.applied", { templateId });
      return {
        id: `qs-${templateId}`,
        kind: "apply_template",
        label: `Apply: ${t.name}`,
        domain: "productivity",
        sourceModule: CEX_MODULE_IDS.quickStartTemplates,
        estimatedClicksSaved: t.clicksVsBlank,
        createdAt: new Date(),
        payload: { templateId, workspaceKind: t.workspaceKind },
      };
    },
  };
}
