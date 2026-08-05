import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { WorkspaceManager } from "../workspace-manager/workspace-manager.js";

export interface OpenWorkspaceSession {
  readonly workspaceId: string;
  readonly openedAt: Date;
  readonly lastActivatedAt: Date;
}

export interface MultiWorkspaceSupport {
  open(workspaceId: string): OpenWorkspaceSession;
  close(workspaceId: string): void;
  switchTo(workspaceId: string): OpenWorkspaceSession;
  getActiveId(): string | undefined;
  listOpen(): readonly OpenWorkspaceSession[];
  isOpen(workspaceId: string): boolean;
  recent(limit?: number): readonly string[];
}

/**
 * Multi-Workspace Support — session-level open set, active switch, MRU.
 */
export function createMultiWorkspaceSupport(deps: {
  workspaceManager: WorkspaceManager;
  events: EventBus;
}): MultiWorkspaceSupport {
  const { workspaceManager, events } = deps;
  const open = new Map<string, OpenWorkspaceSession>();
  let activeId: string | undefined;
  const mru: string[] = [];

  function touchMru(workspaceId: string): void {
    const idx = mru.indexOf(workspaceId);
    if (idx >= 0) {
      mru.splice(idx, 1);
    }
    mru.unshift(workspaceId);
  }

  function requireKnown(workspaceId: string): void {
    if (!workspaceManager.has(workspaceId)) {
      throw new Error(`Cannot open unknown workspace: ${workspaceId}`);
    }
  }

  return {
    open(workspaceId) {
      requireKnown(workspaceId);
      const existing = open.get(workspaceId);
      if (existing) {
        return existing;
      }
      const now = new Date();
      const session: OpenWorkspaceSession = {
        workspaceId,
        openedAt: now,
        lastActivatedAt: now,
      };
      open.set(workspaceId, session);
      touchMru(workspaceId);
      if (activeId === undefined) {
        activeId = workspaceId;
        events.publish("workspace.switched", { toId: workspaceId });
      }
      return session;
    },

    close(workspaceId) {
      if (!open.has(workspaceId)) {
        throw new Error(`Workspace is not open: ${workspaceId}`);
      }
      open.delete(workspaceId);
      const mruIdx = mru.indexOf(workspaceId);
      if (mruIdx >= 0) {
        mru.splice(mruIdx, 1);
      }
      events.publish("workspace.closed", { workspaceId });

      if (activeId === workspaceId) {
        const next = mru[0];
        activeId = next;
        if (next) {
          const session = open.get(next);
          if (session) {
            open.set(next, {
              ...session,
              lastActivatedAt: new Date(),
            });
          }
          events.publish("workspace.switched", {
            fromId: workspaceId,
            toId: next,
          });
        }
      }
    },

    switchTo(workspaceId) {
      requireKnown(workspaceId);
      if (!open.has(workspaceId)) {
        this.open(workspaceId);
      }
      const fromId = activeId;
      const session = open.get(workspaceId);
      if (!session) {
        throw new Error(`Workspace is not open: ${workspaceId}`);
      }
      const updated: OpenWorkspaceSession = {
        ...session,
        lastActivatedAt: new Date(),
      };
      open.set(workspaceId, updated);
      activeId = workspaceId;
      touchMru(workspaceId);
      if (fromId !== workspaceId) {
        const payload =
          fromId === undefined
            ? { toId: workspaceId }
            : { fromId, toId: workspaceId };
        events.publish("workspace.switched", payload);
      }
      return updated;
    },

    getActiveId() {
      return activeId;
    },

    listOpen() {
      return Object.freeze([...open.values()]);
    },

    isOpen(workspaceId) {
      return open.has(workspaceId);
    },

    recent(limit = 10) {
      return Object.freeze(mru.slice(0, Math.max(0, limit)));
    },
  };
}
