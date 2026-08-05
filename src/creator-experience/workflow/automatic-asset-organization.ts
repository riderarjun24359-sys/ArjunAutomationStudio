import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface AssetOrgInput {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
}

export interface AssetOrgPlan {
  readonly assetId: string;
  readonly suggestedFolder: string;
  readonly reason: string;
}

export interface AutomaticAssetOrganization {
  readonly moduleId: typeof CEX_MODULE_IDS.automaticAssetOrganization;
  plan(assets: readonly AssetOrgInput[]): readonly AssetOrgPlan[];
  apply(plans: readonly AssetOrgPlan[]): ExperienceAction;
}

function folderFor(kind: string, name: string): { folder: string; reason: string } {
  const k = kind.toLowerCase();
  const n = name.toLowerCase();
  if (k.includes("video") || n.endsWith(".mp4") || n.endsWith(".mov")) {
    return { folder: "footage", reason: "Video media" };
  }
  if (k.includes("audio") || n.endsWith(".wav") || n.endsWith(".mp3")) {
    return { folder: "audio", reason: "Audio media" };
  }
  if (k.includes("image") || n.endsWith(".png") || n.endsWith(".jpg")) {
    return { folder: "graphics", reason: "Still graphics" };
  }
  return { folder: "02-working", reason: "General working assets" };
}

export function createAutomaticAssetOrganization(deps: {
  events: EventBus;
}): AutomaticAssetOrganization {
  return {
    moduleId: CEX_MODULE_IDS.automaticAssetOrganization,
    plan(assets) {
      return Object.freeze(
        assets.map((a) => {
          const { folder, reason } = folderFor(a.kind, a.name);
          return { assetId: a.id, suggestedFolder: folder, reason };
        }),
      );
    },
    apply(plans) {
      deps.events.publish("creator-experience.assets.organized", {
        count: plans.length,
      });
      return {
        id: `org-${Date.now().toString(36)}`,
        kind: "organize_assets",
        label: `Auto-organize ${plans.length} assets`,
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.automaticAssetOrganization,
        estimatedClicksSaved: Math.max(1, plans.length),
        createdAt: new Date(),
        payload: { count: plans.length },
      };
    },
  };
}
