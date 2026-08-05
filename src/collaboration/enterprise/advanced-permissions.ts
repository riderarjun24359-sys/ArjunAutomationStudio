/**
 * Advanced permissions — ABAC-style grants layered on role permissions.
 */

export type PermissionEffect = "allow" | "deny";

export interface PermissionGrant {
  readonly id: string;
  readonly principalId: string;
  readonly resource: string;
  readonly action: string;
  readonly effect: PermissionEffect;
  readonly condition?: string;
}

export interface AdvancedPermissions {
  grant(input: Omit<PermissionGrant, "id"> & { id?: string }): PermissionGrant;
  revoke(id: string): boolean;
  /**
   * Deny overrides allow. Missing grant → defaultDeny.
   */
  decide(
    principalId: string,
    resource: string,
    action: string,
    defaultDeny?: boolean,
  ): { allowed: boolean; matchedGrantId?: string; reason: string };
  list(principalId?: string): readonly PermissionGrant[];
  clear(): void;
}

let seq = 0;

function resourceMatches(pattern: string, resource: string): boolean {
  if (pattern === "*" || pattern === resource) return true;
  if (pattern.endsWith("*")) {
    const prefix = pattern.slice(0, -1);
    return resource.startsWith(prefix);
  }
  return false;
}

function actionMatches(pattern: string, action: string): boolean {
  return pattern === "*" || pattern === action;
}

export function createAdvancedPermissions(): AdvancedPermissions {
  const grants = new Map<string, PermissionGrant>();

  return {
    grant(input) {
      const id = input.id ?? `perm-${++seq}`;
      const g: PermissionGrant = {
        id,
        principalId: input.principalId,
        resource: input.resource,
        action: input.action,
        effect: input.effect,
        ...(input.condition !== undefined ? { condition: input.condition } : {}),
      };
      grants.set(id, g);
      return g;
    },
    revoke(id) {
      return grants.delete(id);
    },
    decide(principalId, resource, action, defaultDeny = true) {
      const matches = [...grants.values()].filter(
        (g) =>
          g.principalId === principalId &&
          resourceMatches(g.resource, resource) &&
          actionMatches(g.action, action),
      );
      const deny = matches.find((g) => g.effect === "deny");
      if (deny) {
        return {
          allowed: false,
          matchedGrantId: deny.id,
          reason: "explicit deny",
        };
      }
      const allow = matches.find((g) => g.effect === "allow");
      if (allow) {
        return {
          allowed: true,
          matchedGrantId: allow.id,
          reason: "explicit allow",
        };
      }
      return {
        allowed: !defaultDeny,
        reason: defaultDeny ? "default deny" : "default allow",
      };
    },
    list(principalId) {
      const list = principalId
        ? [...grants.values()].filter((g) => g.principalId === principalId)
        : [...grants.values()];
      return Object.freeze(list);
    },
    clear() {
      grants.clear();
    },
  };
}
