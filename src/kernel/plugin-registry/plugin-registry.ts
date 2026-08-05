/**
 * Plugin registry — registration and lifecycle hooks only.
 * No marketplace, no real plugin execution beyond test doubles.
 */

export type PluginLifecycleState =
  | "declared"
  | "enabled"
  | "running"
  | "suspended"
  | "retired";

export type PluginRiskClass = "low" | "medium" | "high";

export interface PluginDeclaration {
  readonly id: string;
  readonly name: string;
  readonly ownerId: string;
  readonly riskClass: PluginRiskClass;
  readonly requiredScopes: readonly string[];
  readonly description?: string;
}

export interface RegisteredPlugin extends PluginDeclaration {
  readonly state: PluginLifecycleState;
  readonly registeredAt: Date;
  readonly updatedAt: Date;
}

export type PluginLifecycleHook = (
  plugin: RegisteredPlugin,
  from: PluginLifecycleState,
  to: PluginLifecycleState,
) => void;

const ALLOWED_TRANSITIONS: Record<
  PluginLifecycleState,
  readonly PluginLifecycleState[]
> = {
  declared: ["enabled", "retired"],
  enabled: ["running", "suspended", "retired"],
  running: ["enabled", "suspended"],
  suspended: ["enabled", "retired"],
  retired: [],
};

export interface PluginRegistry {
  register(declaration: PluginDeclaration): RegisteredPlugin;
  get(id: string): RegisteredPlugin | undefined;
  list(filter?: { state?: PluginLifecycleState }): readonly RegisteredPlugin[];
  transition(id: string, to: PluginLifecycleState): RegisteredPlugin;
  onLifecycle(hook: PluginLifecycleHook): () => void;
  has(id: string): boolean;
  clear(): void;
}

export function createPluginRegistry(): PluginRegistry {
  const plugins = new Map<string, RegisteredPlugin>();
  const hooks = new Set<PluginLifecycleHook>();

  function notify(
    plugin: RegisteredPlugin,
    from: PluginLifecycleState,
    to: PluginLifecycleState,
  ): void {
    for (const hook of [...hooks]) {
      hook(plugin, from, to);
    }
  }

  return {
    register(declaration) {
      if (plugins.has(declaration.id)) {
        throw new Error(`Plugin already registered: ${declaration.id}`);
      }
      const now = new Date();
      const plugin: RegisteredPlugin = Object.freeze({
        ...declaration,
        state: "declared",
        registeredAt: now,
        updatedAt: now,
      });
      plugins.set(declaration.id, plugin);
      notify(plugin, "declared", "declared");
      return plugin;
    },

    get(id) {
      return plugins.get(id);
    },

    list(filter) {
      let items = [...plugins.values()];
      if (filter?.state) {
        items = items.filter((p) => p.state === filter.state);
      }
      return Object.freeze(items);
    },

    transition(id, to) {
      const current = plugins.get(id);
      if (!current) {
        throw new Error(`Plugin not found: ${id}`);
      }
      const allowed = ALLOWED_TRANSITIONS[current.state];
      if (!allowed.includes(to)) {
        throw new Error(
          `Invalid plugin lifecycle transition: ${current.state} → ${to}`,
        );
      }
      const next: RegisteredPlugin = Object.freeze({
        ...current,
        state: to,
        updatedAt: new Date(),
      });
      plugins.set(id, next);
      notify(next, current.state, to);
      return next;
    },

    onLifecycle(hook) {
      hooks.add(hook);
      return () => {
        hooks.delete(hook);
      };
    },

    has(id) {
      return plugins.has(id);
    },

    clear() {
      plugins.clear();
      hooks.clear();
    },
  };
}
