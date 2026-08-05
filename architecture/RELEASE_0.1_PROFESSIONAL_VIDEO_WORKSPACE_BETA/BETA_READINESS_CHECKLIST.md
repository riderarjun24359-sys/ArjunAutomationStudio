# Beta Readiness Checklist — Release 0.1

Automated via `ve.verifyBetaReadiness()` / `createBetaReadiness().verify(...)`.

## Checklist

- [x] Feature flag `video-editing.release.0.1` enabled
- [x] Editor version is `0.1.0`
- [x] Keyboard defaults have no conflicts
- [x] UX consistency review passes
- [x] Accessibility covered ops present (≥10)
- [x] High contrast preference available
- [x] Crash reporter hook installable
- [x] Beta feedback store accepts submissions
- [x] Memory soft limits defined
- [x] Timeline optimizer supports windowed queries
- [x] Documentation checklist present

## Manual / product sign-off (host app)

- [ ] Long session soak on target hardware (optional host)
- [ ] Sample creator project import path verified in host shell
- [ ] Beta feedback channel monitored by product team

## Quality gates

| Gate | Command / suite |
|------|-----------------|
| TypeScript | `npm run typecheck` |
| ESLint | `npm run lint` |
| Unit | `tests/unit/video-editing-*.test.ts` |
| Integration | `tests/integration/video-editing-*.test.ts` |
| E2E workflow | `tests/e2e/video-editing-release-0.1-e2e.test.ts` |
| Perf (large) | `tests/workspace/video-editing-large-project.test.ts` |
| Memory | `tests/workspace/video-editing-memory.test.ts` |
| A11y | `tests/workspace/video-editing-a11y.test.ts` |
| Beta readiness | `tests/workflow/video-editing-beta-readiness.test.ts` |
