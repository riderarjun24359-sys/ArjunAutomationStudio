/**
 * Organization management — orgs, departments, workspace membership.
 */

export interface Organization {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly createdAt: Date;
}

export interface Department {
  readonly id: string;
  readonly orgId: string;
  readonly name: string;
}

export interface OrgWorkspaceLink {
  readonly orgId: string;
  readonly workspaceId: string;
  readonly departmentId?: string;
}

export interface OrganizationManagement {
  createOrg(input: { id?: string; name: string; slug: string }): Organization;
  addDepartment(orgId: string, name: string): Department;
  linkWorkspace(
    orgId: string,
    workspaceId: string,
    departmentId?: string,
  ): OrgWorkspaceLink;
  getOrg(id: string): Organization | undefined;
  listOrgs(): readonly Organization[];
  listDepartments(orgId: string): readonly Department[];
  listWorkspaces(orgId: string): readonly OrgWorkspaceLink[];
  clear(): void;
}

let oSeq = 0;
let dSeq = 0;

export function createOrganizationManagement(): OrganizationManagement {
  const orgs = new Map<string, Organization>();
  const departments = new Map<string, Department>();
  const links: OrgWorkspaceLink[] = [];

  return {
    createOrg(input) {
      const id = input.id ?? `org-${++oSeq}`;
      if ([...orgs.values()].some((o) => o.slug === input.slug)) {
        throw new Error(`Org slug already exists: ${input.slug}`);
      }
      const org: Organization = {
        id,
        name: input.name,
        slug: input.slug,
        createdAt: new Date(),
      };
      orgs.set(id, org);
      return org;
    },
    addDepartment(orgId, name) {
      if (!orgs.has(orgId)) throw new Error(`Unknown org: ${orgId}`);
      const id = `dept-${++dSeq}`;
      const dept: Department = { id, orgId, name };
      departments.set(id, dept);
      return dept;
    },
    linkWorkspace(orgId, workspaceId, departmentId) {
      if (!orgs.has(orgId)) throw new Error(`Unknown org: ${orgId}`);
      if (departmentId && !departments.has(departmentId)) {
        throw new Error(`Unknown department: ${departmentId}`);
      }
      const link: OrgWorkspaceLink = {
        orgId,
        workspaceId,
        ...(departmentId !== undefined ? { departmentId } : {}),
      };
      links.push(link);
      return link;
    },
    getOrg(id) {
      return orgs.get(id);
    },
    listOrgs() {
      return Object.freeze([...orgs.values()]);
    },
    listDepartments(orgId) {
      return Object.freeze(
        [...departments.values()].filter((d) => d.orgId === orgId),
      );
    },
    listWorkspaces(orgId) {
      return Object.freeze(links.filter((l) => l.orgId === orgId));
    },
    clear() {
      orgs.clear();
      departments.clear();
      links.length = 0;
    },
  };
}
