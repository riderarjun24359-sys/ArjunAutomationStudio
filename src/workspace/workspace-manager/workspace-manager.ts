import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  WorkspaceDefinition,
  WorkspaceKind,
  WorkspaceLifecycle,
  WorkspaceRegistry,
} from "../../kernel/workspace-registry/workspace-registry.js";

export interface CreateWorkspaceInput {
  readonly id: string;
  readonly name: string;
  readonly kind: WorkspaceKind;
  readonly parentId?: string;
  readonly ownerId?: string;
  readonly metadata?: Readonly<Record<string, string>>;
}

export interface WorkspaceManager {
  create(input: CreateWorkspaceInput): WorkspaceDefinition;
  get(id: string): WorkspaceDefinition | undefined;
  list(filter?: {
    kind?: WorkspaceKind;
    lifecycle?: WorkspaceLifecycle;
  }): readonly WorkspaceDefinition[];
  setLifecycle(id: string, lifecycle: WorkspaceLifecycle): WorkspaceDefinition;
  childrenOf(parentId: string): readonly WorkspaceDefinition[];
  has(id: string): boolean;
}

/**
 * Workspace Manager — creates/lists/lifecycle-transitions workspaces
 * via the kernel Workspace Registry (no second tenancy model).
 */
export function createWorkspaceManager(deps: {
  registry: WorkspaceRegistry;
  events: EventBus;
}): WorkspaceManager {
  const { registry, events } = deps;
  const lifecycleOverrides = new Map<string, WorkspaceLifecycle>();

  function resolve(def: WorkspaceDefinition): WorkspaceDefinition {
    const lifecycle = lifecycleOverrides.get(def.id) ?? def.lifecycle;
    if (lifecycle === def.lifecycle) {
      return def;
    }
    return Object.freeze({ ...def, lifecycle });
  }

  return {
    create(input) {
      const definition: WorkspaceDefinition = {
        id: input.id,
        name: input.name,
        kind: input.kind,
        lifecycle: "active",
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
        ...(input.ownerId !== undefined ? { ownerId: input.ownerId } : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      };
      registry.register(definition);
      events.publish("workspace.registered", { workspaceId: definition.id });
      events.publish("workspace.created", { workspaceId: definition.id });
      return definition;
    },

    get(id) {
      const def = registry.get(id);
      return def ? resolve(def) : undefined;
    },

    list(filter) {
      const items = registry.list().map(resolve);
      let result = items;
      if (filter?.kind) {
        result = result.filter((w) => w.kind === filter.kind);
      }
      if (filter?.lifecycle) {
        result = result.filter((w) => w.lifecycle === filter.lifecycle);
      }
      return Object.freeze(result);
    },

    setLifecycle(id, lifecycle) {
      const def = registry.get(id);
      if (!def) {
        throw new Error(`Workspace not found: ${id}`);
      }
      lifecycleOverrides.set(id, lifecycle);
      return resolve(def);
    },

    childrenOf(parentId) {
      return Object.freeze(registry.childrenOf(parentId).map(resolve));
    },

    has(id) {
      return registry.has(id);
    },
  };
}
