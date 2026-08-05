# Problems Found — Project Phoenix

| ID | Severity | Area | Problem |
|----|----------|------|---------|
| P1 | High | Architecture tests | `ALLOWED_TOP_LEVEL` duplicated across 14 boundary files — drift risk when adding packages |
| P2 | Medium | Memory | Audio/design autosave retained unlimited revisions |
| P3 | Medium | Background | Media background queue retained all terminal jobs indefinitely |
| P4 | Medium | Marketplace audit | Olympus `marketplacePaymentsAbsent` hard-coded `true` (not derived) |
| P5 | Medium | ADL honesty | Olympus theme tokens used placeholder keys (`adl.color.bg`) not Sprint X.1 vocabulary |
| P6 | Low | SIL readiness | Did not assert `neverInterruptUsers` / human-final-control explicitly |
| P7 | Low | Economy readiness | Did not assert sales `simulated` or scan policy text for gateway names |
| P8 | Low | Dead code | Unused `assistantAction` export in workflow-assistant |
| P9 | Low | Docs audit | Olympus required docs omitted Sprint X.1 path |
| P10 | Info | Product scope | No product UI — claiming full V1 UI would be dishonest |
| P11 | Info | Versioning | Package was 0.5.3; layer versions vs package version needed clearer PRODUCT_READINESS wording |
| P12 | Info | Duplication | Near-identical autosave/trim/undo across video/audio/design (defer shared lib) |
| P13 | Info | Perf tests | Wall-clock large-project tests remain flake candidates on slow hosts |
| P14 | Info | Recovery parity | Audio/design lack video-grade error-boundary / crash-reporter |
