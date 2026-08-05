# Tests

Automated verification for Studio Kernel (Sprint 10), Workspace Framework (Sprint 12), and Project & Asset Foundation (Sprint 13).

| Suite | Path | Purpose |
|-------|------|---------|
| Unit | `tests/unit/` | Kernel, workspace, and foundation modules |
| Integration | `tests/integration/` | Kernel boot, workspace shell, project-asset flows |
| Architecture | `tests/architecture/` | Domain boundary checks (no forbidden domains) |

```bash
npm test
```
