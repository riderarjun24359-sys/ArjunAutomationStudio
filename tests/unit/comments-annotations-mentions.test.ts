import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createCommentSystem } from "../../src/collaboration/comment-system/comment-system.js";
import { createAnnotationEngine } from "../../src/collaboration/annotation-engine/annotation-engine.js";
import { createMentionSystem } from "../../src/collaboration/mention-system/mention-system.js";

describe("Comments, annotations, mentions", () => {
  it("creates threaded comments on target refs", () => {
    const events = createEventBus();
    const created = vi.fn();
    events.subscribe("collaboration.comment.created", created);
    const comments = createCommentSystem({ events });
    const target = { kind: "asset" as const, id: "asset-1" };

    const root = comments.create({
      target,
      authorId: "alice",
      body: "Looks good overall",
    });
    const reply = comments.create({
      target,
      authorId: "bob",
      body: "Thanks!",
      parentId: root.id,
    });

    expect(comments.listForTarget(target)).toHaveLength(2);
    expect(comments.listReplies(root.id)[0]?.id).toBe(reply.id);
    expect(comments.listThread(root.id)).toHaveLength(2);
    expect(created).toHaveBeenCalled();
  });

  it("stores structured annotations with optional timecode/frame data", () => {
    const annotations = createAnnotationEngine({ events: createEventBus() });
    const ann = annotations.create({
      target: { kind: "version", id: "v3" },
      authorId: "alice",
      body: "Cut here",
      timecodeMs: 12_500,
      frame: 300,
      rangeStartMs: 12_000,
      rangeEndMs: 13_000,
    });

    expect(ann.kind).toBe("range");
    expect(ann.timecodeMs).toBe(12_500);
    expect(ann.frame).toBe(300);
    expect(
      annotations.listForTarget({ kind: "version", id: "v3" }),
    ).toHaveLength(1);
  });

  it("parses and stores @mentions from comment text", () => {
    const events = createEventBus();
    const mentioned = vi.fn();
    events.subscribe("collaboration.mention.created", mentioned);
    const mentions = createMentionSystem({ events });

    expect(mentions.parseMentions("Hey @alice and @bob-1")).toEqual([
      "alice",
      "bob-1",
    ]);

    const stored = mentions.extractAndStore({
      text: "Ping @alice please",
      sourceType: "comment",
      sourceId: "c1",
      mentionedBy: "bob",
      knownActors: ["alice", "carol"],
    });

    expect(stored).toHaveLength(1);
    expect(mentions.listForActor("alice")).toHaveLength(1);
    expect(mentioned).toHaveBeenCalledWith(
      expect.objectContaining({
        mentionedActorId: "alice",
        sourceId: "c1",
      }),
    );
  });
});
