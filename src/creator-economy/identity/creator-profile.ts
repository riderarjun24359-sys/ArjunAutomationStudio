import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CreatorLevel, CreatorProfileRecord, VerificationStatus } from "../types.js";

export interface CreateCreatorProfileInput {
  readonly id?: string;
  readonly handle: string;
  readonly displayName: string;
  readonly actorId: string;
  readonly bio?: string;
  readonly skills?: readonly string[];
}

export interface CreatorProfileService {
  create(input: CreateCreatorProfileInput): CreatorProfileRecord;
  update(
    id: string,
    patch: Partial<Pick<CreatorProfileRecord, "displayName" | "bio" | "skills">>,
  ): CreatorProfileRecord;
  get(id: string): CreatorProfileRecord | undefined;
  getByHandle(handle: string): CreatorProfileRecord | undefined;
  getByActor(actorId: string): CreatorProfileRecord | undefined;
  setLevel(id: string, level: CreatorLevel): CreatorProfileRecord;
  setVerification(id: string, status: VerificationStatus): CreatorProfileRecord;
  list(): readonly CreatorProfileRecord[];
  clear(): void;
}

let seq = 0;

function normalizeHandle(handle: string): string {
  const h = handle.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (h.length < 2) throw new Error("Handle must be at least 2 characters");
  return h;
}

export function createCreatorProfileService(deps: {
  events: EventBus;
}): CreatorProfileService {
  const byId = new Map<string, CreatorProfileRecord>();
  const byHandle = new Map<string, string>();
  const byActor = new Map<string, string>();

  function require(id: string): CreatorProfileRecord {
    const p = byId.get(id);
    if (!p) throw new Error(`Unknown creator profile: ${id}`);
    return p;
  }

  return {
    create(input) {
      const handle = normalizeHandle(input.handle);
      if (byHandle.has(handle)) throw new Error(`Handle taken: ${handle}`);
      if (byActor.has(input.actorId)) {
        throw new Error(`Actor already has a creator profile: ${input.actorId}`);
      }
      seq += 1;
      const id = input.id ?? `creator-${seq}`;
      if (byId.has(id)) throw new Error(`Creator already exists: ${id}`);
      const now = new Date();
      const record: CreatorProfileRecord = {
        id,
        handle,
        displayName: input.displayName.trim(),
        actorId: input.actorId,
        level: "newcomer",
        verificationStatus: "unverified",
        skills: Object.freeze([...(input.skills ?? [])]),
        createdAt: now,
        updatedAt: now,
        ...(input.bio !== undefined ? { bio: input.bio } : {}),
      };
      byId.set(id, Object.freeze(record));
      byHandle.set(handle, id);
      byActor.set(input.actorId, id);
      deps.events.publish("creator-economy.profile.created", {
        creatorId: id,
        handle,
      });
      return record;
    },

    update(id, patch) {
      const existing = require(id);
      const next: CreatorProfileRecord = Object.freeze({
        ...existing,
        ...(patch.displayName !== undefined
          ? { displayName: patch.displayName.trim() }
          : {}),
        ...(patch.bio !== undefined ? { bio: patch.bio } : {}),
        ...(patch.skills !== undefined
          ? { skills: Object.freeze([...patch.skills]) }
          : {}),
        updatedAt: new Date(),
      });
      byId.set(id, next);
      return next;
    },

    get(id) {
      return byId.get(id);
    },

    getByHandle(handle) {
      const id = byHandle.get(normalizeHandle(handle));
      return id ? byId.get(id) : undefined;
    },

    getByActor(actorId) {
      const id = byActor.get(actorId);
      return id ? byId.get(id) : undefined;
    },

    setLevel(id, level) {
      const existing = require(id);
      const next: CreatorProfileRecord = Object.freeze({
        ...existing,
        level,
        updatedAt: new Date(),
      });
      byId.set(id, next);
      deps.events.publish("creator-economy.level.changed", {
        creatorId: id,
        level,
      });
      return next;
    },

    setVerification(id, status) {
      const existing = require(id);
      const next: CreatorProfileRecord = Object.freeze({
        ...existing,
        verificationStatus: status,
        updatedAt: new Date(),
      });
      byId.set(id, next);
      deps.events.publish("creator-economy.verification.changed", {
        creatorId: id,
        status,
      });
      return next;
    },

    list() {
      return Object.freeze([...byId.values()]);
    },

    clear() {
      byId.clear();
      byHandle.clear();
      byActor.clear();
    },
  };
}
