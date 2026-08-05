import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type SampleProjectSpec,
} from "../types.js";

export interface SampleProjects {
  readonly moduleId: typeof CEX_MODULE_IDS.sampleProjects;
  list(filter?: { beginnerFriendly?: boolean }): readonly SampleProjectSpec[];
  open(sampleId: string): ExperienceAction | undefined;
  lastOpenedId(): string | undefined;
}

const SAMPLES: readonly SampleProjectSpec[] = Object.freeze([
  {
    id: "sample-social-reel",
    name: "Social Reel Starter",
    description: "Vertical video + captions — ready to customize in minutes.",
    workspaceKinds: ["video"],
    assetCount: 6,
    beginnerFriendly: true,
  },
  {
    id: "sample-podcast-cut",
    name: "Podcast Cutdown",
    description: "Multi-track audio with markers for a clean first edit.",
    workspaceKinds: ["audio"],
    assetCount: 4,
    beginnerFriendly: true,
  },
  {
    id: "sample-brand-kit",
    name: "Brand Kit Board",
    description: "Design pages with logo, color, and type placeholders.",
    workspaceKinds: ["design"],
    assetCount: 8,
    beginnerFriendly: true,
  },
  {
    id: "sample-campaign",
    name: "Cross-media Campaign",
    description: "Unified project spanning video, audio, and design.",
    workspaceKinds: ["video", "audio", "design"],
    assetCount: 14,
    beginnerFriendly: false,
  },
]);

export function createSampleProjects(deps: {
  events: EventBus;
}): SampleProjects {
  let lastOpened: string | undefined;

  return {
    moduleId: CEX_MODULE_IDS.sampleProjects,
    list(filter) {
      if (filter?.beginnerFriendly === undefined) return SAMPLES;
      return Object.freeze(
        SAMPLES.filter((s) => s.beginnerFriendly === filter.beginnerFriendly),
      );
    },
    open(sampleId) {
      const sample = SAMPLES.find((s) => s.id === sampleId);
      if (!sample) return undefined;
      lastOpened = sampleId;
      deps.events.publish("creator-experience.sample.opened", { sampleId });
      return {
        id: `sample-open-${sampleId}`,
        kind: "apply_template",
        label: `Open sample: ${sample.name}`,
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.sampleProjects,
        estimatedClicksSaved: 8,
        createdAt: new Date(),
        payload: { sampleId, assetCount: sample.assetCount },
      };
    },
    lastOpenedId() {
      return lastOpened;
    },
  };
}
