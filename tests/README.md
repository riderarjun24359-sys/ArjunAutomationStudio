# Tests

Automated verification for the Studio Kernel (Sprint 10).

| Suite | Path | Purpose |
|-------|------|---------|
| Unit | `tests/unit/` | Each registry, bus, flags, config, health |
| Integration | `tests/integration/` | Kernel boot and cross-registry coordination |
| Architecture | `tests/architecture/` | Kernel-only boundary (no forbidden domains) |

```bash
npm test
```
