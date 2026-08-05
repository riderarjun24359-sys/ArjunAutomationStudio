import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { TargetKind } from "../../collaboration/types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";
import type { CreativeWorkspaceKind } from "../types.js";

export interface ReviewPipelineItem {
  readonly sessionId: string;
  readonly targetId: string;
  readonly targetKind: string;
  readonly workspaceKind?: CreativeWorkspaceKind;
  readonly status: string;
}

export interface ReviewPipeline {
  openReview(input: {
    sessionId: string;
    createdBy: string;
    targetId: string;
    targetKind?: string;
    title: string;
    workspaceKind?: CreativeWorkspaceKind;
  }): ReviewPipelineItem;
  list(): readonly ReviewPipelineItem[];
}

export function createReviewPipeline(deps: {
  collaboration: CollaborationFoundation;
  context: SharedProjectContext;
  collabWorkspaceId: () => string;
}): ReviewPipeline {
  const meta = new Map<string, { workspaceKind?: CreativeWorkspaceKind }>();

  return {
    openReview(input) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const targetKind = (input.targetKind ?? "asset") as TargetKind;
      deps.collaboration.reviewSessions.open({
        id: input.sessionId,
        workspaceId: deps.collabWorkspaceId(),
        openedBy: input.createdBy,
        title: input.title,
        targets: [{ kind: targetKind, id: input.targetId }],
      });
      meta.set(input.sessionId, {
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
      });
      return {
        sessionId: input.sessionId,
        targetId: input.targetId,
        targetKind,
        status: "open",
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
      };
    },

    list() {
      const sessions = deps.collaboration.reviewSessions.list({
        workspaceId: deps.collabWorkspaceId(),
      });
      return Object.freeze(
        sessions.map((s) => {
          const m = meta.get(s.id);
          const target = s.targets[0]!;
          return {
            sessionId: s.id,
            targetId: target.id,
            targetKind: target.kind,
            status: s.status,
            ...(m?.workspaceKind !== undefined
              ? { workspaceKind: m.workspaceKind }
              : {}),
          };
        }),
      );
    },
  };
}
