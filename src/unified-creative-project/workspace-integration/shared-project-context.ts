import type { CreativeWorkspaceKind } from "../types.js";

export interface SharedProjectContextState {
  readonly projectId: string;
  readonly projectName: string;
  readonly actorId: string;
  readonly attachedWorkspaces: readonly CreativeWorkspaceKind[];
  readonly activeWorkspace: CreativeWorkspaceKind | null;
  readonly videoSessionId?: string;
  readonly audioSessionId?: string;
  readonly designSessionId?: string;
}

export interface SharedProjectContext {
  get(): SharedProjectContextState | undefined;
  open(input: {
    projectId: string;
    projectName: string;
    actorId: string;
  }): SharedProjectContextState;
  attach(kind: CreativeWorkspaceKind): SharedProjectContextState;
  setActive(kind: CreativeWorkspaceKind): SharedProjectContextState;
  setSession(kind: CreativeWorkspaceKind, sessionId: string): SharedProjectContextState;
  clear(): void;
}

export function createSharedProjectContext(): SharedProjectContext {
  let state: SharedProjectContextState | undefined;

  function requireState(): SharedProjectContextState {
    if (!state) {
      throw new Error("No shared project context open");
    }
    return state;
  }

  return {
    get() {
      return state;
    },

    open(input) {
      state = {
        projectId: input.projectId,
        projectName: input.projectName,
        actorId: input.actorId,
        attachedWorkspaces: Object.freeze([]),
        activeWorkspace: null,
      };
      return state;
    },

    attach(kind) {
      const cur = requireState();
      if (cur.attachedWorkspaces.includes(kind)) return cur;
      state = {
        ...cur,
        attachedWorkspaces: Object.freeze([...cur.attachedWorkspaces, kind]),
      };
      return state;
    },

    setActive(kind) {
      const cur = requireState();
      if (!cur.attachedWorkspaces.includes(kind)) {
        throw new Error(`Workspace not attached: ${kind}`);
      }
      state = { ...cur, activeWorkspace: kind };
      return state;
    },

    setSession(kind, sessionId) {
      const cur = requireState();
      state = {
        ...cur,
        ...(kind === "video" ? { videoSessionId: sessionId } : {}),
        ...(kind === "audio" ? { audioSessionId: sessionId } : {}),
        ...(kind === "design" ? { designSessionId: sessionId } : {}),
      };
      return state;
    },

    clear() {
      state = undefined;
    },
  };
}
