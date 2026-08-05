import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type WorkspacePreset,
} from "../types.js";

export interface WorkspacePresets {
  readonly moduleId: typeof CEX_MODULE_IDS.workspacePresets;
  list(): readonly WorkspacePreset[];
  apply(presetId: string): ExperienceAction | undefined;
  activeId(): string | undefined;
}

const PRESETS: readonly WorkspacePreset[] = Object.freeze([
  {
    id: "preset-edit",
    name: "Focused edit",
    layoutHint: "timeline-dominant",
    panels: ["timeline", "preview", "inspector"],
    themeHint: "studio-dark",
  },
  {
    id: "preset-review",
    name: "Review mode",
    layoutHint: "preview-dominant",
    panels: ["preview", "comments", "checklist"],
  },
  {
    id: "preset-organize",
    name: "Organize assets",
    layoutHint: "bin-dominant",
    panels: ["media-bin", "folders", "tags"],
  },
]);

export function createWorkspacePresets(deps: {
  events: EventBus;
}): WorkspacePresets {
  let active: string | undefined;

  return {
    moduleId: CEX_MODULE_IDS.workspacePresets,
    list() {
      return PRESETS;
    },
    apply(presetId) {
      const p = PRESETS.find((x) => x.id === presetId);
      if (!p) return undefined;
      active = presetId;
      deps.events.publish("creator-experience.preset.applied", { presetId });
      return {
        id: `preset-${presetId}`,
        kind: "apply_preset",
        label: `Apply preset: ${p.name}`,
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.workspacePresets,
        estimatedClicksSaved: 5,
        createdAt: new Date(),
        payload: { presetId, panels: p.panels },
      };
    },
    activeId() {
      return active;
    },
  };
}
