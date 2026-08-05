/**
 * In-memory feature flag system with typed get/set/override.
 * No remote config service.
 */

export interface FeatureFlagDefinition {
  readonly key: string;
  readonly description: string;
  readonly defaultEnabled: boolean;
}

export interface FeatureFlagState {
  readonly key: string;
  readonly description: string;
  readonly defaultEnabled: boolean;
  readonly enabled: boolean;
  readonly overridden: boolean;
}

export interface FeatureFlagSystem {
  define(definition: FeatureFlagDefinition): void;
  isEnabled(key: string): boolean;
  set(key: string, enabled: boolean): void;
  override(key: string, enabled: boolean): void;
  clearOverride(key: string): void;
  get(key: string): FeatureFlagState | undefined;
  list(): readonly FeatureFlagState[];
  has(key: string): boolean;
  clear(): void;
}

export function createFeatureFlagSystem(): FeatureFlagSystem {
  const definitions = new Map<string, FeatureFlagDefinition>();
  const overrides = new Map<string, boolean>();

  function resolve(key: string): FeatureFlagState {
    const def = definitions.get(key);
    if (!def) {
      throw new Error(`Unknown feature flag: ${key}`);
    }
    const overridden = overrides.has(key);
    const enabled = overridden
      ? (overrides.get(key) as boolean)
      : def.defaultEnabled;
    return {
      key: def.key,
      description: def.description,
      defaultEnabled: def.defaultEnabled,
      enabled,
      overridden,
    };
  }

  return {
    define(definition) {
      if (definitions.has(definition.key)) {
        throw new Error(`Feature flag already defined: ${definition.key}`);
      }
      definitions.set(definition.key, Object.freeze({ ...definition }));
    },

    isEnabled(key) {
      return resolve(key).enabled;
    },

    set(key, enabled) {
      if (!definitions.has(key)) {
        throw new Error(`Unknown feature flag: ${key}`);
      }
      overrides.set(key, enabled);
    },

    override(key, enabled) {
      this.set(key, enabled);
    },

    clearOverride(key) {
      if (!definitions.has(key)) {
        throw new Error(`Unknown feature flag: ${key}`);
      }
      overrides.delete(key);
    },

    get(key) {
      if (!definitions.has(key)) {
        return undefined;
      }
      return resolve(key);
    },

    list() {
      return Object.freeze([...definitions.keys()].map((k) => resolve(k)));
    },

    has(key) {
      return definitions.has(key);
    },

    clear() {
      definitions.clear();
      overrides.clear();
    },
  };
}
