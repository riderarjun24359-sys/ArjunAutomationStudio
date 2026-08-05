import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface MentionRecord {
  readonly id: string;
  readonly mentionedActorId: string;
  readonly sourceType: "comment" | "annotation" | "task" | "other";
  readonly sourceId: string;
  readonly mentionedBy: string;
  readonly offset?: number;
  readonly createdAt: Date;
}

export interface CreateMentionInput {
  readonly id?: string;
  readonly mentionedActorId: string;
  readonly sourceType: MentionRecord["sourceType"];
  readonly sourceId: string;
  readonly mentionedBy: string;
  readonly offset?: number;
}

export interface MentionSystem {
  /** Parse @handles from text (alphanumeric / underscore / hyphen). */
  parseMentions(text: string): readonly string[];
  create(input: CreateMentionInput): MentionRecord;
  /** Parse text and store mentions for a source. */
  extractAndStore(input: {
    text: string;
    sourceType: MentionRecord["sourceType"];
    sourceId: string;
    mentionedBy: string;
    knownActors?: ReadonlySet<string> | readonly string[];
  }): readonly MentionRecord[];
  listForSource(
    sourceType: MentionRecord["sourceType"],
    sourceId: string,
  ): readonly MentionRecord[];
  listForActor(actorId: string): readonly MentionRecord[];
  size(): number;
  clear(): void;
}

export interface MentionSystemDeps {
  readonly events: EventBus;
}

const MENTION_RE = /@([A-Za-z0-9_-]+)/g;

let seq = 0;

/**
 * Mention System — parse/store @mentions on comments (and related sources).
 */
export function createMentionSystem(deps: MentionSystemDeps): MentionSystem {
  const { events } = deps;
  const mentions = new Map<string, MentionRecord>();

  return {
    parseMentions(text) {
      const found = new Set<string>();
      for (const match of text.matchAll(MENTION_RE)) {
        const handle = match[1];
        if (handle) found.add(handle);
      }
      return Object.freeze([...found]);
    },

    create(input) {
      seq += 1;
      const id = input.id ?? `mention-${seq}`;
      if (mentions.has(id)) {
        throw new Error(`Mention already exists: ${id}`);
      }
      const record: MentionRecord = {
        id,
        mentionedActorId: input.mentionedActorId,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        mentionedBy: input.mentionedBy,
        createdAt: new Date(),
        ...(input.offset !== undefined ? { offset: input.offset } : {}),
      };
      mentions.set(id, Object.freeze(record));
      events.publish("collaboration.mention.created", {
        mentionId: id,
        mentionedActorId: input.mentionedActorId,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        mentionedBy: input.mentionedBy,
      });
      return record;
    },

    extractAndStore(input) {
      const handles = this.parseMentions(input.text);
      const known =
        input.knownActors === undefined
          ? undefined
          : input.knownActors instanceof Set
            ? input.knownActors
            : new Set(input.knownActors);
      const created: MentionRecord[] = [];
      for (const handle of handles) {
        if (known && !known.has(handle)) continue;
        created.push(
          this.create({
            mentionedActorId: handle,
            sourceType: input.sourceType,
            sourceId: input.sourceId,
            mentionedBy: input.mentionedBy,
          }),
        );
      }
      return Object.freeze(created);
    },

    listForSource(sourceType, sourceId) {
      return Object.freeze(
        [...mentions.values()].filter(
          (m) => m.sourceType === sourceType && m.sourceId === sourceId,
        ),
      );
    },

    listForActor(actorId) {
      return Object.freeze(
        [...mentions.values()].filter((m) => m.mentionedActorId === actorId),
      );
    },

    size() {
      return mentions.size;
    },

    clear() {
      mentions.clear();
    },
  };
}
