import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  ConfigValue,
  ConfigurationRegistry,
} from "../../kernel/configuration-registry/configuration-registry.js";

export interface PreferenceDefinition<T extends ConfigValue = ConfigValue> {
  readonly key: string;
  readonly description: string;
  readonly defaultValue: T;
  readonly category?: string;
}

export interface PreferenceState<T extends ConfigValue = ConfigValue> {
  readonly key: string;
  readonly description: string;
  readonly defaultValue: T;
  readonly value: T;
  readonly overridden: boolean;
  readonly category?: string;
}

export interface PreferencesSystem {
  define<T extends ConfigValue>(def: PreferenceDefinition<T>): void;
  get<T extends ConfigValue = ConfigValue>(key: string): T;
  set(key: string, value: ConfigValue): void;
  reset(key: string): void;
  getState(key: string): PreferenceState | undefined;
  list(category?: string): readonly PreferenceState[];
  has(key: string): boolean;
}

/**
 * Preferences System — typed prefs layered on Configuration Registry.
 */
export function createPreferencesSystem(deps: {
  config: ConfigurationRegistry;
  events: EventBus;
}): PreferencesSystem {
  const { config, events } = deps;
  const categories = new Map<string, string | undefined>();

  return {
    define(def) {
      const configKey = `prefs.${def.key}`;
      if (!config.has(configKey)) {
        config.define({
          key: configKey,
          description: def.description,
          defaultValue: def.defaultValue,
        });
      }
      categories.set(def.key, def.category);
    },

    get<T extends ConfigValue = ConfigValue>(key: string): T {
      return config.get<T>(`prefs.${key}`);
    },

    set(key, value) {
      const configKey = `prefs.${key}`;
      if (!config.has(configKey)) {
        throw new Error(`Unknown preference: ${key}`);
      }
      config.set(configKey, value);
      events.publish("preference.changed", { key });
      events.publish("config.changed", { key: configKey });
    },

    reset(key) {
      const configKey = `prefs.${key}`;
      if (!config.has(configKey)) {
        throw new Error(`Unknown preference: ${key}`);
      }
      config.clearOverride(configKey);
      events.publish("preference.changed", { key });
      events.publish("config.changed", { key: configKey });
    },

    getState(key) {
      const state = config.getState(`prefs.${key}`);
      if (!state) {
        return undefined;
      }
      const category = categories.get(key);
      return {
        key,
        description: state.description,
        defaultValue: state.defaultValue,
        value: state.value,
        overridden: state.overridden,
        ...(category !== undefined ? { category } : {}),
      };
    },

    list(category) {
      const states: PreferenceState[] = [];
      for (const key of categories.keys()) {
        const state = this.getState(key);
        if (!state) continue;
        if (category && state.category !== category) continue;
        states.push(state);
      }
      return Object.freeze(states);
    },

    has(key) {
      return categories.has(key) && config.has(`prefs.${key}`);
    },
  };
}
