import { describe, expect, it } from "vitest";
import {
  createAdvancedPermissions,
  createOrganizationManagement,
} from "../../../src/collaboration/enterprise/index.js";

describe("Program D — enterprise", () => {
  it("manages orgs and ABAC grants", () => {
    const orgs = createOrganizationManagement();
    const org = orgs.createOrg({ name: "Forge", slug: "forge" });
    const dept = orgs.addDepartment(org.id, "Post");
    orgs.linkWorkspace(org.id, "ws-1", dept.id);
    expect(orgs.listWorkspaces(org.id)).toHaveLength(1);

    const perms = createAdvancedPermissions();
    perms.grant({
      principalId: "u1",
      resource: "project:*",
      action: "edit",
      effect: "allow",
    });
    perms.grant({
      principalId: "u1",
      resource: "project:secret",
      action: "edit",
      effect: "deny",
    });
    expect(perms.decide("u1", "project:open", "edit").allowed).toBe(true);
    expect(perms.decide("u1", "project:secret", "edit").allowed).toBe(false);
  });
});
