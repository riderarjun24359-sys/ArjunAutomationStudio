import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { NotificationLevel } from "../types.js";

/**
 * Status Bar — headless model for the persistent shell status strip.
 * Items are contributed by feature modules and rendered by the UI layer;
 * this module owns ordering, severity, and command association only.
 */

export type StatusBarAlign = "left" | "center" | "right";

export type StatusBarLevel = NotificationLevel | "neutral";

export interface StatusBarItemInput {
  readonly id: string;
  readonly label: string;
  readonly value?: string;
  readonly align?: StatusBarAlign;
  /** Higher priority sorts earlier within its alignment group. */
  readonly priority?: number;
  readonly level?: StatusBarLevel;
  readonly tooltip?: string;
  /** Command executed when the item is activated by pointer or keyboard. */
  readonly commandId?: string;
  /** Overrides the derived accessible name when the visual label is terse. */
  readonly ariaLabel?: string;
  /** Marks long-running work so the UI can render AML-19 sync motion. */
  readonly busy?: boolean;
}

export interface StatusBarItem {
  readonly id: string;
  readonly label: string;
  readonly value?: string;
  readonly align: StatusBarAlign;
  readonly priority: number;
  readonly level: StatusBarLevel;
  readonly tooltip?: string;
  readonly commandId?: string;
  readonly ariaLabel: string;
  readonly busy: boolean;
  readonly updatedAt: Date;
}

export interface StatusBarSnapshot {
  readonly left: readonly StatusBarItem[];
  readonly center: readonly StatusBarItem[];
  readonly right: readonly StatusBarItem[];
  /** Most severe level currently present, for shell-level affordances. */
  readonly highestLevel: StatusBarLevel;
  readonly busy: boolean;
}

export interface StatusBar {
  register(input: StatusBarItemInput): StatusBarItem;
  /** Registers or replaces — safe for repeated UI-driven updates. */
  upsert(input: StatusBarItemInput): StatusBarItem;
  update(
    id: string,
    patch: Omit<Partial<StatusBarItemInput>, "id">,
  ): StatusBarItem;
  remove(id: string): boolean;
  get(id: string): StatusBarItem | undefined;
  list(align?: StatusBarAlign): readonly StatusBarItem[];
  snapshot(): StatusBarSnapshot;
  clear(): void;
}

const LEVEL_SEVERITY: Readonly<Record<StatusBarLevel, number>> = Object.freeze({
  neutral: 0,
  info: 1,
  success: 2,
  warning: 3,
  error: 4,
});

function accessibleName(input: StatusBarItemInput): string {
  if (input.ariaLabel !== undefined) {
    return input.ariaLabel;
  }
  return input.value === undefined
    ? input.label
    : `${input.label}: ${input.value}`;
}

function materialize(input: StatusBarItemInput): StatusBarItem {
  return Object.freeze({
    id: input.id,
    label: input.label,
    align: input.align ?? "left",
    priority: input.priority ?? 0,
    level: input.level ?? "neutral",
    ariaLabel: accessibleName(input),
    busy: input.busy ?? false,
    updatedAt: new Date(),
    ...(input.value !== undefined ? { value: input.value } : {}),
    ...(input.tooltip !== undefined ? { tooltip: input.tooltip } : {}),
    ...(input.commandId !== undefined ? { commandId: input.commandId } : {}),
  });
}

function sortItems(items: readonly StatusBarItem[]): readonly StatusBarItem[] {
  return Object.freeze(
    [...items].sort(
      (a, b) => b.priority - a.priority || a.id.localeCompare(b.id),
    ),
  );
}

/**
 * Status Bar — ordered, severity-aware status item registry.
 */
export function createStatusBar(deps: { events: EventBus }): StatusBar {
  const { events } = deps;
  /** Declared inputs are kept so patches can re-derive defaults faithfully. */
  const declarations = new Map<string, StatusBarItemInput>();
  const items = new Map<string, StatusBarItem>();

  function store(input: StatusBarItemInput, reason: string): StatusBarItem {
    const item = materialize(input);
    declarations.set(input.id, Object.freeze({ ...input }));
    items.set(item.id, item);
    events.publish("status-bar.changed", { itemId: item.id, reason });
    return item;
  }

  return {
    register(input) {
      if (items.has(input.id)) {
        throw new Error(`Status bar item already registered: ${input.id}`);
      }
      return store(input, "register");
    },

    upsert(input) {
      return store(input, items.has(input.id) ? "update" : "register");
    },

    update(id, patch) {
      const declared = declarations.get(id);
      if (!declared) {
        throw new Error(`Unknown status bar item: ${id}`);
      }
      return store({ ...declared, ...patch, id }, "update");
    },

    remove(id) {
      declarations.delete(id);
      const removed = items.delete(id);
      if (removed) {
        events.publish("status-bar.changed", { itemId: id, reason: "remove" });
      }
      return removed;
    },

    get(id) {
      return items.get(id);
    },

    list(align) {
      const all = [...items.values()];
      return sortItems(align ? all.filter((item) => item.align === align) : all);
    },

    snapshot() {
      const all = [...items.values()];
      let highest: StatusBarLevel = "neutral";
      let busy = false;
      for (const item of all) {
        if (LEVEL_SEVERITY[item.level] > LEVEL_SEVERITY[highest]) {
          highest = item.level;
        }
        if (item.busy) {
          busy = true;
        }
      }
      return Object.freeze({
        left: sortItems(all.filter((item) => item.align === "left")),
        center: sortItems(all.filter((item) => item.align === "center")),
        right: sortItems(all.filter((item) => item.align === "right")),
        highestLevel: highest,
        busy,
      });
    },

    clear() {
      declarations.clear();
      items.clear();
      events.publish("status-bar.changed", { itemId: "*", reason: "clear" });
    },
  };
}
