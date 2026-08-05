# Program D — Enterprise

## Composed existing

- Team workspaces — `team-workspace-manager`
- Approval workflows — `approval-workflow`
- Audit logs — `audit-trail`
- Role permissions — `role-permission-layer`

## Added for V1 RC

| Module | Path |
|--------|------|
| Organization management | `src/collaboration/enterprise/organization-management.ts` |
| Advanced permissions (ABAC) | `src/collaboration/enterprise/advanced-permissions.ts` |

Settings UI surfaces org + permission decide() results and Program gate status.
