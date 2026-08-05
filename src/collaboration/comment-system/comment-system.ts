import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TargetRef } from "../types.js";
import { targetKey } from "../types.js";

export interface CommentRecord {
  readonly id: string;
  readonly target: TargetRef;
  readonly authorId: string;
  readonly body: string;
  readonly parentId?: string;
  readonly contextId?: string;
  readonly workspaceId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly resolved: boolean;
}

export interface CreateCommentInput {
  readonly id?: string;
  readonly target: TargetRef;
  readonly authorId: string;
  readonly body: string;
  readonly parentId?: string;
  readonly contextId?: string;
  readonly workspaceId?: string;
}

export interface CommentSystem {
  create(input: CreateCommentInput): CommentRecord;
  resolve(id: string): CommentRecord;
  get(id: string): CommentRecord | undefined;
  listForTarget(target: TargetRef): readonly CommentRecord[];
  listReplies(parentId: string): readonly CommentRecord[];
  listThread(rootId: string): readonly CommentRecord[];
  size(): number;
  clear(): void;
}

export interface CommentSystemDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Comment System — threaded comments on work-object target refs.
 */
export function createCommentSystem(deps: CommentSystemDeps): CommentSystem {
  const { events } = deps;
  const comments = new Map<string, CommentRecord>();

  function require(id: string): CommentRecord {
    const c = comments.get(id);
    if (!c) {
      throw new Error(`Unknown comment: ${id}`);
    }
    return c;
  }

  return {
    create(input) {
      if (!input.body.trim()) {
        throw new Error("Comment body must not be empty");
      }
      if (input.parentId) {
        const parent = require(input.parentId);
        if (targetKey(parent.target) !== targetKey(input.target)) {
          throw new Error("Reply target must match parent comment target");
        }
      }
      seq += 1;
      const id = input.id ?? `comment-${seq}`;
      if (comments.has(id)) {
        throw new Error(`Comment already exists: ${id}`);
      }
      const now = new Date();
      const record: CommentRecord = {
        id,
        target: Object.freeze({ ...input.target }),
        authorId: input.authorId,
        body: input.body,
        createdAt: now,
        updatedAt: now,
        resolved: false,
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
        ...(input.contextId !== undefined
          ? { contextId: input.contextId }
          : {}),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
      };
      comments.set(id, Object.freeze(record));
      events.publish("collaboration.comment.created", {
        commentId: id,
        authorId: input.authorId,
        targetKind: input.target.kind,
        targetId: input.target.id,
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
      });
      return record;
    },

    resolve(id) {
      const existing = require(id);
      const next: CommentRecord = {
        ...existing,
        resolved: true,
        updatedAt: new Date(),
      };
      comments.set(id, Object.freeze(next));
      events.publish("collaboration.comment.resolved", { commentId: id });
      return next;
    },

    get(id) {
      return comments.get(id);
    },

    listForTarget(target) {
      const key = targetKey(target);
      return Object.freeze(
        [...comments.values()].filter((c) => targetKey(c.target) === key),
      );
    },

    listReplies(parentId) {
      return Object.freeze(
        [...comments.values()].filter((c) => c.parentId === parentId),
      );
    },

    listThread(rootId) {
      require(rootId);
      const out: CommentRecord[] = [];
      const walk = (id: string) => {
        const node = comments.get(id);
        if (!node) return;
        out.push(node);
        for (const reply of [...comments.values()].filter(
          (c) => c.parentId === id,
        )) {
          walk(reply.id);
        }
      };
      walk(rootId);
      return Object.freeze(out);
    },

    size() {
      return comments.size;
    },

    clear() {
      comments.clear();
    },
  };
}
