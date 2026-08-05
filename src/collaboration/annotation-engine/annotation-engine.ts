import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TargetRef } from "../types.js";
import { targetKey } from "../types.js";

/**
 * Annotation Engine — structured annotation data (not a drawing UI).
 * Optional timeline position fields are data only (Sprint 14 adjacency).
 */
export type AnnotationKind = "point" | "range" | "timecode" | "note";

export interface AnnotationRecord {
  readonly id: string;
  readonly target: TargetRef;
  readonly authorId: string;
  readonly kind: AnnotationKind;
  readonly body: string;
  readonly contextId?: string;
  readonly workspaceId?: string;
  /** Optional timeline position (ms) — data only, not an editor. */
  readonly timecodeMs?: number;
  /** Optional frame index — data only. */
  readonly frame?: number;
  readonly rangeStartMs?: number;
  readonly rangeEndMs?: number;
  readonly pointX?: number;
  readonly pointY?: number;
  readonly createdAt: Date;
}

export interface CreateAnnotationInput {
  readonly id?: string;
  readonly target: TargetRef;
  readonly authorId: string;
  readonly kind?: AnnotationKind;
  readonly body: string;
  readonly contextId?: string;
  readonly workspaceId?: string;
  readonly timecodeMs?: number;
  readonly frame?: number;
  readonly rangeStartMs?: number;
  readonly rangeEndMs?: number;
  readonly pointX?: number;
  readonly pointY?: number;
}

export interface AnnotationEngine {
  create(input: CreateAnnotationInput): AnnotationRecord;
  get(id: string): AnnotationRecord | undefined;
  listForTarget(target: TargetRef): readonly AnnotationRecord[];
  size(): number;
  clear(): void;
}

export interface AnnotationEngineDeps {
  readonly events: EventBus;
}

let seq = 0;

export function createAnnotationEngine(
  deps: AnnotationEngineDeps,
): AnnotationEngine {
  const { events } = deps;
  const items = new Map<string, AnnotationRecord>();

  return {
    create(input) {
      if (!input.body.trim()) {
        throw new Error("Annotation body must not be empty");
      }
      if (
        input.rangeStartMs !== undefined &&
        input.rangeEndMs !== undefined &&
        input.rangeEndMs < input.rangeStartMs
      ) {
        throw new Error("rangeEndMs must be >= rangeStartMs");
      }
      seq += 1;
      const id = input.id ?? `annotation-${seq}`;
      if (items.has(id)) {
        throw new Error(`Annotation already exists: ${id}`);
      }
      const kind =
        input.kind ??
        (input.rangeStartMs !== undefined
          ? "range"
          : input.timecodeMs !== undefined || input.frame !== undefined
            ? "timecode"
            : input.pointX !== undefined
              ? "point"
              : "note");
      const record: AnnotationRecord = {
        id,
        target: Object.freeze({ ...input.target }),
        authorId: input.authorId,
        kind,
        body: input.body,
        createdAt: new Date(),
        ...(input.contextId !== undefined
          ? { contextId: input.contextId }
          : {}),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.timecodeMs !== undefined
          ? { timecodeMs: input.timecodeMs }
          : {}),
        ...(input.frame !== undefined ? { frame: input.frame } : {}),
        ...(input.rangeStartMs !== undefined
          ? { rangeStartMs: input.rangeStartMs }
          : {}),
        ...(input.rangeEndMs !== undefined
          ? { rangeEndMs: input.rangeEndMs }
          : {}),
        ...(input.pointX !== undefined ? { pointX: input.pointX } : {}),
        ...(input.pointY !== undefined ? { pointY: input.pointY } : {}),
      };
      items.set(id, Object.freeze(record));
      events.publish("collaboration.annotation.created", {
        annotationId: id,
        authorId: input.authorId,
        targetKind: input.target.kind,
        targetId: input.target.id,
        kind,
      });
      return record;
    },

    get(id) {
      return items.get(id);
    },

    listForTarget(target) {
      const key = targetKey(target);
      return Object.freeze(
        [...items.values()].filter((a) => targetKey(a.target) === key),
      );
    },

    size() {
      return items.size;
    },

    clear() {
      items.clear();
    },
  };
}
