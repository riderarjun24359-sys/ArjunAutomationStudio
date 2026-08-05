import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { WorkQueueItem, WorkQueueRecord } from "../types.js";

export interface CreateWorkQueueInput {
  readonly id?: string;
  readonly projectId: string;
  readonly runId: string;
}

export interface EnqueueWorkItemInput {
  readonly queueId: string;
  readonly taskId: string;
  readonly title: string;
  readonly assigneeId?: string;
}

export interface WorkQueue {
  create(input: CreateWorkQueueInput): WorkQueueRecord;
  enqueue(input: EnqueueWorkItemInput): WorkQueueItem;
  markAssigned(itemId: string, assigneeId: string): WorkQueueItem;
  markDone(itemId: string): WorkQueueItem;
  get(queueId: string): WorkQueueRecord | undefined;
  listItems(queueId: string): readonly WorkQueueItem[];
  getItem(itemId: string): WorkQueueItem | undefined;
  clear(): void;
  size(): number;
}

/**
 * Lightweight Work Queue — project/run scoped items linked to collaboration tasks.
 */
export function createWorkQueue(deps: { events: EventBus }): WorkQueue {
  const { events } = deps;
  const queues = new Map<string, WorkQueueRecord>();
  const items = new Map<string, WorkQueueItem>();
  let seq = 0;

  return {
    create(input) {
      const id = input.id ?? `wq_${++seq}`;
      if (queues.has(id)) {
        throw new Error(`Work queue already exists: ${id}`);
      }
      const record: WorkQueueRecord = Object.freeze({
        id,
        projectId: input.projectId,
        runId: input.runId,
        createdAt: new Date(),
        itemIds: Object.freeze([] as string[]),
      });
      queues.set(id, record);
      events.publish("creator-e2e.work-queue.created", {
        queueId: id,
        projectId: input.projectId,
        runId: input.runId,
      });
      return record;
    },

    enqueue(input) {
      const queue = queues.get(input.queueId);
      if (!queue) {
        throw new Error(`Work queue not found: ${input.queueId}`);
      }
      const id = `wqi_${++seq}`;
      const item: WorkQueueItem = Object.freeze({
        id,
        queueId: input.queueId,
        taskId: input.taskId,
        title: input.title,
        status:
          input.assigneeId !== undefined
            ? ("assigned" as const)
            : ("queued" as const),
        createdAt: new Date(),
        ...(input.assigneeId !== undefined
          ? { assigneeId: input.assigneeId }
          : {}),
      });
      items.set(id, item);
      const next: WorkQueueRecord = Object.freeze({
        ...queue,
        itemIds: Object.freeze([...queue.itemIds, id]),
      });
      queues.set(input.queueId, next);
      events.publish("creator-e2e.work-queue.item-enqueued", {
        queueId: input.queueId,
        itemId: id,
        taskId: input.taskId,
      });
      return item;
    },

    markAssigned(itemId, assigneeId) {
      const existing = items.get(itemId);
      if (!existing) {
        throw new Error(`Work queue item not found: ${itemId}`);
      }
      const next: WorkQueueItem = Object.freeze({
        ...existing,
        assigneeId,
        status: "assigned",
      });
      items.set(itemId, next);
      return next;
    },

    markDone(itemId) {
      const existing = items.get(itemId);
      if (!existing) {
        throw new Error(`Work queue item not found: ${itemId}`);
      }
      const next: WorkQueueItem = Object.freeze({
        ...existing,
        status: "done",
      });
      items.set(itemId, next);
      return next;
    },

    get(queueId) {
      return queues.get(queueId);
    },

    listItems(queueId) {
      const queue = queues.get(queueId);
      if (!queue) return Object.freeze([]);
      return Object.freeze(
        queue.itemIds
          .map((id) => items.get(id))
          .filter((i): i is WorkQueueItem => i !== undefined),
      );
    },

    getItem(itemId) {
      return items.get(itemId);
    },

    clear() {
      queues.clear();
      items.clear();
    },

    size() {
      return queues.size;
    },
  };
}
