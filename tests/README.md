# Tests

Automated verification for Studio Kernel (Sprint 10), Workspace Framework (Sprint 12), Project & Asset Foundation (Sprint 13), and Media Engine Foundation (Sprint 14).

| Suite | Path | Purpose |
|-------|------|---------|
| Unit | `tests/unit/` | Kernel, workspace, foundation, and media-engine modules |
| Integration | `tests/integration/` | Kernel boot, workspace shell, project-asset, media-engine flows |
| Architecture | `tests/architecture/` | Domain boundary checks (media-engine allowed; no editor/marketplace/publishing/AI/effects) |

```bash
npm test
```
