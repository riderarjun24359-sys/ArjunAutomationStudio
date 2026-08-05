import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface CollaborationContext {
  readonly id: string;
  readonly name: string;
  readonly workspaceId?: string;
  readonly projectId?: string;
  readonly createdAt: Date;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface RegisterContextInput {
  readonly id: string;
  readonly name: string;
  readonly workspaceId?: string;
  readonly projectId?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface CollaborationRegistry {
  register(input: RegisterContextInput): CollaborationContext;
  get(id: string): CollaborationContext | undefined;
  list(filter?: {
    workspaceId?: string;
    projectId?: string;
  }): readonly CollaborationContext[];
  has(id: string): boolean;
  size(): number;
  clear(): void;
}

export interface CollaborationRegistryDeps {
  readonly events: EventBus;
}

/**
 * Collaboration Registry — register collaboration contexts (workspace/project scoped).
 */
export function createCollaborationRegistry(
  deps: CollaborationRegistryDeps,
): CollaborationRegistry {
  const { events } = deps;
  const contexts = new Map<string, CollaborationContext>();

  return {
    register(input) {
      if (contexts.has(input.id)) {
        throw new Error(`Collaboration context already exists: ${input.id}`);
      }
      if (!input.workspaceId && !input.projectId) {
        throw new Error(
          "Collaboration context requires workspaceId and/or projectId",
        );
      }
      const ctx: CollaborationContext = {
        id: input.id,
        name: input.name,
        createdAt: new Date(),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.projectId !== undefined
          ? { projectId: input.projectId }
          : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      };
      contexts.set(input.id, Object.freeze(ctx));
      events.publish("collaboration.context.registered", {
        contextId: input.id,
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.projectId !== undefined
          ? { projectId: input.projectId }
          : {}),
      });
      return ctx;
    },

    get(id) {
      return contexts.get(id);
    },

    list(filter) {
      let result = [...contexts.values()];
      if (filter?.workspaceId !== undefined) {
        result = result.filter((c) => c.workspaceId === filter.workspaceId);
      }
      if (filter?.projectId !== undefined) {
        result = result.filter((c) => c.projectId === filter.projectId);
      }
      return Object.freeze(result);
    },

    has(id) {
      return contexts.has(id);
    },

    size() {
      return contexts.size;
    },

    clear() {
      contexts.clear();
    },
  };
}
