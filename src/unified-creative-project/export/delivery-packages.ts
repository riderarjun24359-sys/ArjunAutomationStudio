import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DeliveryPackageRecord } from "../types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface DeliveryPackageService {
  create(input: {
    id?: string;
    title: string;
    assetIds: readonly string[];
    formats: readonly string[];
    manifest?: Readonly<Record<string, string>>;
  }): DeliveryPackageRecord;
  get(id: string): DeliveryPackageRecord | undefined;
  list(): readonly DeliveryPackageRecord[];
  clear(): void;
}

let seq = 0;

export function createDeliveryPackageService(deps: {
  events: EventBus;
  context: SharedProjectContext;
}): DeliveryPackageService {
  const items = new Map<string, DeliveryPackageRecord>();

  return {
    create(input) {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      seq += 1;
      const id = input.id ?? `pkg-${seq}`;
      const record: DeliveryPackageRecord = {
        id,
        projectId: ctx.projectId,
        title: input.title.trim(),
        assetIds: Object.freeze([...input.assetIds]),
        formats: Object.freeze([...input.formats]),
        createdAt: new Date(),
        manifest: Object.freeze({
          projectId: ctx.projectId,
          title: input.title.trim(),
          ...(input.manifest ?? {}),
        }),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.package.created", {
        projectId: ctx.projectId,
        packageId: id,
      });
      return record;
    },

    get(id) {
      return items.get(id);
    },

    list() {
      const ctx = deps.context.get();
      if (!ctx) return Object.freeze([]);
      return Object.freeze(
        [...items.values()].filter((p) => p.projectId === ctx.projectId),
      );
    },

    clear() {
      items.clear();
    },
  };
}
