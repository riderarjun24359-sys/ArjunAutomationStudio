import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SharedProjectContext } from "./shared-project-context.js";
import type { CreativeWorkspaceKind } from "../types.js";

export interface NavigationEntry {
  readonly kind: CreativeWorkspaceKind;
  readonly label: string;
  readonly sessionId?: string;
}

export interface CrossWorkspaceNavigation {
  list(): readonly NavigationEntry[];
  goTo(kind: CreativeWorkspaceKind): NavigationEntry;
  current(): NavigationEntry | undefined;
}

const LABELS: Record<CreativeWorkspaceKind, string> = {
  video: "Video Workspace",
  audio: "Audio Workspace",
  design: "Design Workspace",
};

export function createCrossWorkspaceNavigation(deps: {
  events: EventBus;
  context: SharedProjectContext;
}): CrossWorkspaceNavigation {
  return {
    list() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      return Object.freeze(
        ctx.attachedWorkspaces.map((kind) => ({
          kind,
          label: LABELS[kind],
          ...(kind === "video" && ctx.videoSessionId
            ? { sessionId: ctx.videoSessionId }
            : {}),
          ...(kind === "audio" && ctx.audioSessionId
            ? { sessionId: ctx.audioSessionId }
            : {}),
          ...(kind === "design" && ctx.designSessionId
            ? { sessionId: ctx.designSessionId }
            : {}),
        })),
      );
    },

    goTo(kind) {
      const ctx = deps.context.setActive(kind);
      const entry: NavigationEntry = {
        kind,
        label: LABELS[kind],
        ...(kind === "video" && ctx.videoSessionId
          ? { sessionId: ctx.videoSessionId }
          : {}),
        ...(kind === "audio" && ctx.audioSessionId
          ? { sessionId: ctx.audioSessionId }
          : {}),
        ...(kind === "design" && ctx.designSessionId
          ? { sessionId: ctx.designSessionId }
          : {}),
      };
      deps.events.publish("unified.navigation.goto", {
        projectId: ctx.projectId,
        workspaceKind: kind,
      });
      return entry;
    },

    current() {
      const ctx = deps.context.get();
      if (!ctx?.activeWorkspace) return undefined;
      return this.list().find((e) => e.kind === ctx.activeWorkspace);
    },
  };
}
