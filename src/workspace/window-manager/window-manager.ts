import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { WindowKind } from "../types.js";

export interface WindowDefinition {
  readonly id: string;
  readonly title: string;
  readonly kind: WindowKind;
  readonly workspaceId?: string;
}

export interface WindowInstance extends WindowDefinition {
  readonly open: boolean;
  readonly focused: boolean;
}

export interface WindowManager {
  register(definition: WindowDefinition): WindowInstance;
  open(windowId: string): WindowInstance;
  close(windowId: string): WindowInstance;
  focus(windowId: string): WindowInstance;
  get(windowId: string): WindowInstance | undefined;
  list(filter?: { kind?: WindowKind; open?: boolean }): readonly WindowInstance[];
  getFocused(): WindowInstance | undefined;
}

/**
 * Window Manager — logical window registry (main/floating/utility).
 */
export function createWindowManager(deps: { events: EventBus }): WindowManager {
  const { events } = deps;
  const windows = new Map<string, WindowInstance>();

  function require(windowId: string): WindowInstance {
    const win = windows.get(windowId);
    if (!win) {
      throw new Error(`Unknown window: ${windowId}`);
    }
    return win;
  }

  function clearFocus(): void {
    for (const [id, win] of windows) {
      if (win.focused) {
        windows.set(id, { ...win, focused: false });
      }
    }
  }

  return {
    register(definition) {
      if (windows.has(definition.id)) {
        throw new Error(`Window already registered: ${definition.id}`);
      }
      const instance: WindowInstance = {
        ...definition,
        open: false,
        focused: false,
      };
      windows.set(definition.id, Object.freeze(instance));
      return instance;
    },

    open(windowId) {
      const win = require(windowId);
      const next: WindowInstance = { ...win, open: true };
      windows.set(windowId, Object.freeze(next));
      return next;
    },

    close(windowId) {
      const win = require(windowId);
      if (win.kind === "main") {
        throw new Error("Cannot close the main window");
      }
      const next: WindowInstance = { ...win, open: false, focused: false };
      windows.set(windowId, Object.freeze(next));
      return next;
    },

    focus(windowId) {
      const win = require(windowId);
      if (!win.open) {
        throw new Error(`Cannot focus closed window: ${windowId}`);
      }
      clearFocus();
      const next: WindowInstance = { ...win, focused: true };
      windows.set(windowId, Object.freeze(next));
      events.publish("window.focused", { windowId });
      return next;
    },

    get(windowId) {
      return windows.get(windowId);
    },

    list(filter) {
      let items = [...windows.values()];
      if (filter?.kind) {
        items = items.filter((w) => w.kind === filter.kind);
      }
      if (filter?.open !== undefined) {
        items = items.filter((w) => w.open === filter.open);
      }
      return Object.freeze(items);
    },

    getFocused() {
      return [...windows.values()].find((w) => w.focused);
    },
  };
}
