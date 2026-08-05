# Quality Gates — V1 Production

## Rule of five

A change ships only if it is:

1. **Beautiful** — ADL Forge identity (no purple SaaS cliché)
2. **Fast** — no blocking UI for headless ops; budgets respected
3. **Reliable** — tests cover new domain factories; verify green
4. **Useful** — improves creator Learn→Grow productivity
5. **Maintainable** — UI adapters thin; domain headless; no parallel systems

## Automated

```bash
npm run verify          # typecheck + lint + test (domain)
npm run typecheck:studio
npm run verify:architecture
```

## Gate API

`createV1ProductionGate().evaluate()` must return `ok: true` with Programs A–E passing and `paymentsAbsent` + `phoenixPreserved`.
