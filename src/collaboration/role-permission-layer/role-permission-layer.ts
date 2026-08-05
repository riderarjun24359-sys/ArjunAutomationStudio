import type { CollaborationRole, Permission } from "../types.js";
import type { TeamWorkspaceManager } from "../team-workspace-manager/team-workspace-manager.js";

export interface RoleDefinition {
  readonly role: CollaborationRole;
  readonly permissions: readonly Permission[];
  readonly description: string;
}

export interface PermissionCheckResult {
  readonly allowed: boolean;
  readonly role?: CollaborationRole;
  readonly reason?: string;
}

export interface RolePermissionLayer {
  defineRole(definition: RoleDefinition): void;
  getRole(role: CollaborationRole): RoleDefinition | undefined;
  listRoles(): readonly RoleDefinition[];
  roleHasPermission(role: CollaborationRole, permission: Permission): boolean;
  check(
    workspaceId: string,
    actorId: string,
    permission: Permission,
  ): PermissionCheckResult;
  assert(
    workspaceId: string,
    actorId: string,
    permission: Permission,
  ): void;
  seedDefaults(): void;
  clear(): void;
}

export interface RolePermissionLayerDeps {
  readonly team: TeamWorkspaceManager;
}

const DEFAULT_ROLES: readonly RoleDefinition[] = [
  {
    role: "owner",
    description: "Full workspace control including membership",
    permissions: [
      "review.comment",
      "review.annotate",
      "review.open-session",
      "review.close-session",
      "review.approve",
      "review.reject",
      "review.request-changes",
      "review.submit",
      "task.assign",
      "task.complete",
      "task.create",
      "collab.mention",
      "collab.manage-members",
      "audit.read",
    ],
  },
  {
    role: "governor",
    description: "Policy, audit, and elevated review rights",
    permissions: [
      "review.comment",
      "review.annotate",
      "review.open-session",
      "review.close-session",
      "review.approve",
      "review.reject",
      "review.request-changes",
      "review.submit",
      "task.assign",
      "task.complete",
      "task.create",
      "collab.mention",
      "collab.manage-members",
      "audit.read",
    ],
  },
  {
    role: "builder",
    description: "Create/edit work and request review",
    permissions: [
      "review.comment",
      "review.annotate",
      "review.open-session",
      "review.submit",
      "task.create",
      "task.complete",
      "collab.mention",
    ],
  },
  {
    role: "operator",
    description: "Orchestrate logistics and task assignment",
    permissions: [
      "review.comment",
      "review.annotate",
      "review.open-session",
      "review.close-session",
      "review.submit",
      "task.assign",
      "task.complete",
      "task.create",
      "collab.mention",
    ],
  },
  {
    role: "reviewer",
    description: "Comment and decide on attached review objects",
    permissions: [
      "review.comment",
      "review.annotate",
      "review.approve",
      "review.reject",
      "review.request-changes",
      "collab.mention",
    ],
  },
  {
    role: "external",
    description: "Scoped external participant (subset of review rights)",
    permissions: [
      "review.comment",
      "review.annotate",
      "collab.mention",
    ],
  },
];

/**
 * Role & Permission Layer — role definitions + permission checks (foundation only).
 * No login or session auth product — actor IDs only.
 */
export function createRolePermissionLayer(
  deps: RolePermissionLayerDeps,
): RolePermissionLayer {
  const { team } = deps;
  const roles = new Map<CollaborationRole, RoleDefinition>();

  return {
    defineRole(definition) {
      roles.set(
        definition.role,
        Object.freeze({
          role: definition.role,
          description: definition.description,
          permissions: Object.freeze([...definition.permissions]),
        }),
      );
    },

    getRole(role) {
      return roles.get(role);
    },

    listRoles() {
      return Object.freeze([...roles.values()]);
    },

    roleHasPermission(role, permission) {
      return roles.get(role)?.permissions.includes(permission) ?? false;
    },

    check(workspaceId, actorId, permission) {
      const member = team.getMember(workspaceId, actorId);
      if (!member) {
        return {
          allowed: false,
          reason: `Actor ${actorId} is not a member of workspace ${workspaceId}`,
        };
      }
      const allowed = this.roleHasPermission(member.role, permission);
      return {
        allowed,
        role: member.role,
        ...(allowed
          ? {}
          : {
              reason: `Role ${member.role} lacks permission ${permission}`,
            }),
      };
    },

    assert(workspaceId, actorId, permission) {
      const result = this.check(workspaceId, actorId, permission);
      if (!result.allowed) {
        throw new Error(result.reason ?? "Permission denied");
      }
    },

    seedDefaults() {
      for (const def of DEFAULT_ROLES) {
        if (!roles.has(def.role)) {
          this.defineRole(def);
        }
      }
    },

    clear() {
      roles.clear();
    },
  };
}
