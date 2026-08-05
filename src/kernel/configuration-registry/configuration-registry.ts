/**
 * In-memory configuration registry with typed get/set/override.
 * No remote configuration service.
 */

export type ConfigValue = string | number | boolean | null;

export interface ConfigEntry<T extends ConfigValue = ConfigValue> {
  readonly key: string;
  readonly description: string;
  readonly defaultValue: T;
}

export interface ConfigState<T extends ConfigValue = ConfigValue> {
  readonly key: string;
  readonly description: string;
  readonly defaultValue: T;
  readonly value: T;
  readonly overridden: boolean;
}

export interface ConfigurationRegistry {
  define<T extends ConfigValue>(entry: ConfigEntry<T>): void;
  get<T extends ConfigValue = ConfigValue>(key: string): T;
  getState(key: string): ConfigState | undefined;
  set(key: string, value: ConfigValue): void;
  override(key: string, value: ConfigValue): void;
  clearOverride(key: string): void;
  list(): readonly ConfigState[];
  has(key: string): boolean;
  clear(): void;
}

export function createConfigurationRegistry(): ConfigurationRegistry {
  const entries = new Map<string, ConfigEntry>();
  const overrides = new Map<string, ConfigValue>();

  function resolve(key: string): ConfigState {
    const entry = entries.get(key);
    if (!entry) {
      throw new Error(`Unknown configuration key: ${key}`);
    }
    const overridden = overrides.has(key);
    const value = overridden
      ? (overrides.get(key) as ConfigValue)
      : entry.defaultValue;
    return {
      key: entry.key,
      description: entry.description,
      defaultValue: entry.defaultValue,
      value,
      overridden,
    };
  }

  return {
    define(entry) {
      if (entries.has(entry.key)) {
        throw new Error(`Configuration key already defined: ${entry.key}`);
      }
      entries.set(entry.key, Object.freeze({ ...entry }));
    },

    get<T extends ConfigValue = ConfigValue>(key: string): T {
      return resolve(key).value as T;
    },

    getState(key) {
      if (!entries.has(key)) {
        return undefined;
      }
      return resolve(key);
    },

    set(key, value) {
      if (!entries.has(key)) {
        throw new Error(`Unknown configuration key: ${key}`);
      }
      overrides.set(key, value);
    },

    override(key, value) {
      this.set(key, value);
    },

    clearOverride(key) {
      if (!entries.has(key)) {
        throw new Error(`Unknown configuration key: ${key}`);
      }
      overrides.delete(key);
    },

    list() {
      return Object.freeze([...entries.keys()].map((k) => resolve(k)));
    },

    has(key) {
      return entries.has(key);
    },

    clear() {
      entries.clear();
      overrides.clear();
    },
  };
}
