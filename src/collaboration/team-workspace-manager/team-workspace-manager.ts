import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CollaborationRole } from "../types.js";

export interface TeamMembership {
  readonly workspaceId: string;
  readonly actorId: string;
  readonly role: CollaborationRole;
  readonly joinedAt: Date;
}

export interface AddMemberInput {
  readonly workspaceId: string;
  readonly actorId: string;
  readonly role: CollaborationRole;
}

export interface TeamWorkspaceManager {
  addMember(input: AddMemberInput): TeamMembership;
  removeMember(workspaceId: string, actorId: string): void;
  updateRole(
    workspaceId: string,
    actorId: string,
    role: CollaborationRole,
  ): TeamMembership;
  getMember(
    workspaceId: string,
    actorId: string,
  ): TeamMembership | undefined;
  listMembers(workspaceId: string): readonly TeamMembership[];
  listWorkspacesForActor(actorId: string): readonly TeamMembership[];
  hasMember(workspaceId: string, actorId: string): boolean;
  size(): number;
  clear(): void;
}

export interface TeamWorkspaceManagerDeps {
  readonly events: EventBus;
  /** Optional validator against workspace IDs (Sprint 12 adjacency). */
  readonly workspaceExists?: (workspaceId: string) => boolean;
}

function memberKey(workspaceId: string, actorId: string): string {
  return `${workspaceId}::${actorId}`;
}

/**
 * Team Workspace Manager — membership lists for workspaces (actorId + role).
 */
export function createTeamWorkspaceManager(
  deps: TeamWorkspaceManagerDeps,
): TeamWorkspaceManager {
  const { events, workspaceExists } = deps;
  const members = new Map<string, TeamMembership>();

  function assertWorkspace(workspaceId: string): void {
    if (workspaceExists && !workspaceExists(workspaceId)) {
      throw new Error(`Workspace not found: ${workspaceId}`);
    }
  }

  return {
    addMember(input) {
      assertWorkspace(input.workspaceId);
      const key = memberKey(input.workspaceId, input.actorId);
      if (members.has(key)) {
        throw new Error(
          `Member already exists: ${input.actorId} in ${input.workspaceId}`,
        );
      }
      const membership: TeamMembership = {
        workspaceId: input.workspaceId,
        actorId: input.actorId,
        role: input.role,
        joinedAt: new Date(),
      };
      members.set(key, Object.freeze(membership));
      events.publish("collaboration.member.added", {
        workspaceId: input.workspaceId,
        actorId: input.actorId,
        role: input.role,
      });
      return membership;
    },

    removeMember(workspaceId, actorId) {
      const key = memberKey(workspaceId, actorId);
      if (!members.has(key)) {
        throw new Error(`Member not found: ${actorId} in ${workspaceId}`);
      }
      members.delete(key);
      events.publish("collaboration.member.removed", {
        workspaceId,
        actorId,
      });
    },

    updateRole(workspaceId, actorId, role) {
      const key = memberKey(workspaceId, actorId);
      const existing = members.get(key);
      if (!existing) {
        throw new Error(`Member not found: ${actorId} in ${workspaceId}`);
      }
      const next: TeamMembership = { ...existing, role };
      members.set(key, Object.freeze(next));
      events.publish("collaboration.member.role-changed", {
        workspaceId,
        actorId,
        role,
      });
      return next;
    },

    getMember(workspaceId, actorId) {
      return members.get(memberKey(workspaceId, actorId));
    },

    listMembers(workspaceId) {
      return Object.freeze(
        [...members.values()].filter((m) => m.workspaceId === workspaceId),
      );
    },

    listWorkspacesForActor(actorId) {
      return Object.freeze(
        [...members.values()].filter((m) => m.actorId === actorId),
      );
    },

    hasMember(workspaceId, actorId) {
      return members.has(memberKey(workspaceId, actorId));
    },

    size() {
      return members.size;
    },

    clear() {
      members.clear();
    },
  };
}
