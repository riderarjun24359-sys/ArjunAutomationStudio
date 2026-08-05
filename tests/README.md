# Tests

Automated verification for Studio Kernel (Sprint 10), Workspace Framework (Sprint 12), Project & Asset Foundation (Sprint 13), Media Engine Foundation (Sprint 14), and Collaboration & Review Foundation (Sprint 15).

| Suite | Path | Purpose |
|-------|------|---------|
| Unit | `tests/unit/` | Kernel, workspace, foundation, media-engine, and collaboration modules |
| Integration | `tests/integration/` | Kernel boot, workspace shell, project-asset, media-engine, collaboration flows |
| Architecture | `tests/architecture/` | Domain boundary checks (collaboration allowed; no editor/marketplace/publishing/AI/auth product) |

```bash
npm test
```
