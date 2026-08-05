import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type KeyboardProfile,
} from "../types.js";

export interface KeyboardProfiles {
  readonly moduleId: typeof CEX_MODULE_IDS.keyboardProfiles;
  list(): readonly KeyboardProfile[];
  apply(profileId: string): ExperienceAction | undefined;
  active(): KeyboardProfile | undefined;
  resolve(actionId: string): string | undefined;
}

const PROFILES: readonly KeyboardProfile[] = Object.freeze([
  {
    id: "kb-default",
    name: "Studio default",
    bindings: Object.freeze({
      "cmd.search": "Ctrl+K",
      "cmd.save": "Ctrl+S",
      "cmd.undo": "Ctrl+Z",
    }),
  },
  {
    id: "kb-premiere-like",
    name: "NLE familiar",
    bindings: Object.freeze({
      "cmd.search": "Ctrl+K",
      "cmd.save": "Ctrl+S",
      "cmd.ripple-delete": "Shift+Delete",
    }),
  },
  {
    id: "kb-minimal",
    name: "Minimal chords",
    bindings: Object.freeze({
      "cmd.search": "Ctrl+K",
      "cmd.help": "F1",
    }),
  },
]);

export function createKeyboardProfiles(deps: {
  events: EventBus;
}): KeyboardProfiles {
  let activeId = "kb-default";

  return {
    moduleId: CEX_MODULE_IDS.keyboardProfiles,
    list() {
      return PROFILES;
    },
    apply(profileId) {
      const p = PROFILES.find((x) => x.id === profileId);
      if (!p) return undefined;
      activeId = profileId;
      deps.events.publish("creator-experience.keyboard.applied", { profileId });
      return {
        id: `kb-${profileId}`,
        kind: "apply_preset",
        label: `Keyboard: ${p.name}`,
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.keyboardProfiles,
        estimatedClicksSaved: 4,
        createdAt: new Date(),
        payload: { profileId },
      };
    },
    active() {
      return PROFILES.find((p) => p.id === activeId);
    },
    resolve(actionId) {
      return this.active()?.bindings[actionId];
    },
  };
}
