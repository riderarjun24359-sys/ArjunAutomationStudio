import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PanelState } from "../types.js";

export interface PanelDefinition {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly slotId?: string;
  readonly closable?: boolean;
}

export interface PanelInstance extends PanelDefinition {
  readonly state: PanelState;
  readonly focused: boolean;
}

export interface PanelManager {
  register(definition: PanelDefinition): PanelInstance;
  open(workspaceId: string, panelId: string): PanelInstance;
  close(workspaceId: string, panelId: string): PanelInstance;
  hide(workspaceId: string, panelId: string): PanelInstance;
  focus(workspaceId: string, panelId: string): PanelInstance;
  get(workspaceId: string, panelId: string): PanelInstance | undefined;
  list(workspaceId: string, state?: PanelState): readonly PanelInstance[];
  getFocused(workspaceId: string): PanelInstance | undefined;
}

function key(workspaceId: string, panelId: string): string {
  return `${workspaceId}::${panelId}`;
}

/**
 * Panel Manager — register/open/close/focus logical panels per workspace.
 */
export function createPanelManager(deps: { events: EventBus }): PanelManager {
  const { events } = deps;
  const panels = new Map<string, PanelInstance>();

  function require(workspaceId: string, panelId: string): PanelInstance {
    const panel = panels.get(key(workspaceId, panelId));
    if (!panel) {
      throw new Error(`Unknown panel: ${panelId} in workspace ${workspaceId}`);
    }
    return panel;
  }

  function clearFocus(workspaceId: string): void {
    for (const [k, panel] of panels) {
      if (panel.workspaceId === workspaceId && panel.focused) {
        panels.set(k, { ...panel, focused: false });
      }
    }
  }

  return {
    register(definition) {
      const k = key(definition.workspaceId, definition.id);
      if (panels.has(k)) {
        throw new Error(`Panel already registered: ${definition.id}`);
      }
      const instance: PanelInstance = {
        ...definition,
        state: "closed",
        focused: false,
      };
      panels.set(k, Object.freeze(instance));
      return instance;
    },

    open(workspaceId, panelId) {
      const panel = require(workspaceId, panelId);
      const next: PanelInstance = { ...panel, state: "open" };
      panels.set(key(workspaceId, panelId), Object.freeze(next));
      events.publish("panel.opened", { panelId, workspaceId });
      return next;
    },

    close(workspaceId, panelId) {
      const panel = require(workspaceId, panelId);
      if (panel.closable === false) {
        throw new Error(`Panel is not closable: ${panelId}`);
      }
      const next: PanelInstance = {
        ...panel,
        state: "closed",
        focused: false,
      };
      panels.set(key(workspaceId, panelId), Object.freeze(next));
      events.publish("panel.closed", { panelId, workspaceId });
      return next;
    },

    hide(workspaceId, panelId) {
      const panel = require(workspaceId, panelId);
      const next: PanelInstance = {
        ...panel,
        state: "hidden",
        focused: false,
      };
      panels.set(key(workspaceId, panelId), Object.freeze(next));
      return next;
    },

    focus(workspaceId, panelId) {
      const panel = require(workspaceId, panelId);
      if (panel.state !== "open") {
        throw new Error(`Cannot focus closed/hidden panel: ${panelId}`);
      }
      clearFocus(workspaceId);
      const next: PanelInstance = { ...panel, focused: true };
      panels.set(key(workspaceId, panelId), Object.freeze(next));
      return next;
    },

    get(workspaceId, panelId) {
      return panels.get(key(workspaceId, panelId));
    },

    list(workspaceId, state) {
      let items = [...panels.values()].filter(
        (p) => p.workspaceId === workspaceId,
      );
      if (state) {
        items = items.filter((p) => p.state === state);
      }
      return Object.freeze(items);
    },

    getFocused(workspaceId) {
      return [...panels.values()].find(
        (p) => p.workspaceId === workspaceId && p.focused,
      );
    },
  };
}
