/**
 * Workspace registry — conceptual workspace definitions / contexts.
 * Not a full workspace product or engine implementation.
 */

export type WorkspaceKind =
  | "organization"
  | "client-brand"
  | "project"
  | "creator-channel"
  | "external-pocket"
  | "automation-portfolio"
  /** Sprint 18 — Video Editing Workspace V1 */
  | "video-editing"
  /** Release 0.2 — Professional Audio Workspace */
  | "audio-editing"
  /** Release 0.3 — Professional Design Workspace */
  | "design-editing";

export type WorkspaceLifecycle = "active" | "paused" | "archived" | "offboarded";

export interface WorkspaceDefinition {
  readonly id: string;
  readonly name: string;
  readonly kind: WorkspaceKind;
  readonly parentId?: string;
  readonly ownerId?: string;
  readonly lifecycle: WorkspaceLifecycle;
  readonly metadata?: Readonly<Record<string, string>>;
}

export interface WorkspaceRegistry {
  register(definition: WorkspaceDefinition): void;
  get(id: string): WorkspaceDefinition | undefined;
  list(filter?: { kind?: WorkspaceKind; lifecycle?: WorkspaceLifecycle }): readonly WorkspaceDefinition[];
  has(id: string): boolean;
  childrenOf(parentId: string): readonly WorkspaceDefinition[];
  size(): number;
  clear(): void;
}

export function createWorkspaceRegistry(): WorkspaceRegistry {
  const workspaces = new Map<string, WorkspaceDefinition>();

  return {
    register(definition) {
      if (workspaces.has(definition.id)) {
        throw new Error(`Workspace already registered: ${definition.id}`);
      }
      if (definition.parentId && !workspaces.has(definition.parentId)) {
        throw new Error(
          `Parent workspace not found: ${definition.parentId} (for ${definition.id})`,
        );
      }
      workspaces.set(definition.id, Object.freeze({ ...definition }));
    },

    get(id) {
      return workspaces.get(id);
    },

    list(filter) {
      let items = [...workspaces.values()];
      if (filter?.kind) {
        items = items.filter((w) => w.kind === filter.kind);
      }
      if (filter?.lifecycle) {
        items = items.filter((w) => w.lifecycle === filter.lifecycle);
      }
      return Object.freeze(items);
    },

    has(id) {
      return workspaces.has(id);
    },

    childrenOf(parentId) {
      return Object.freeze(
        [...workspaces.values()].filter((w) => w.parentId === parentId),
      );
    },

    size() {
      return workspaces.size;
    },

    clear() {
      workspaces.clear();
    },
  };
}
