import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";
import type { AssetUsageTracking } from "../shared-assets/usage-tracking.js";
import type { CreativeWorkspaceKind } from "../types.js";

export interface ResourceUsageSnapshot {
  readonly projectId: string;
  readonly assetCount: number;
  readonly mediaLinkedApprox: number;
  readonly topAssets: readonly { assetId: string; uses: number }[];
  readonly usesByWorkspace: Readonly<Record<CreativeWorkspaceKind, number>>;
}

export interface ResourceUsageService {
  snapshot(): ResourceUsageSnapshot;
}

export function createResourceUsageService(deps: {
  foundation: ProjectAssetFoundation;
  context: SharedProjectContext;
  usage: AssetUsageTracking;
}): ResourceUsageService {
  return {
    snapshot() {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const assets = deps.foundation.assets.list({ projectId: ctx.projectId });
      const uses = deps.usage.listForProject(ctx.projectId);
      const byWs: Record<CreativeWorkspaceKind, number> = {
        video: 0,
        audio: 0,
        design: 0,
      };
      for (const u of uses) {
        byWs[u.workspaceKind] += 1;
      }
      return {
        projectId: ctx.projectId,
        assetCount: assets.length,
        mediaLinkedApprox: assets.filter(
          (a) => a.kind === "video" || a.kind === "audio" || a.kind === "image",
        ).length,
        topAssets: deps.usage.topAssets(ctx.projectId, 10),
        usesByWorkspace: Object.freeze(byWs),
      };
    },
  };
}
