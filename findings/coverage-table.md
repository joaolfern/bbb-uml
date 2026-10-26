# Coverage Table — Design Pattern Search

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

Values are taken from each `findings/<pattern>.md` and `findings/audit-<pattern>.md` as of 2026-10-23. "—" means the value does not exist in those files.

- **Confidence** is the confidence of the presented example's finding row.
- **Screened** is the number of rows in the pattern file's Screening Candidates table(s).
- **Verified** is the number of candidates classified (`confirmed`, `probable`, `hypothesis` or rejected), i.e. Findings rows plus Rejected Candidates rows.
- **Rejected** is the number of Rejected Candidates rows.

| Pattern | Presented example | Confidence | Search mode | Screened | Verified | Rejected | Audit result | SonarGraph status |
|---|---|---|---|---|---|---|---|---|
| [Facade](facade.md) | `BbbWebApiGWApp` (presented rejected: `RunningMeeting`) | confirmed | — <sup>1</sup> | — | 68 (19 findings: 8 confirmed, 8 probable, 3 hypothesis; 49 rejected) <sup>2</sup> | 49 | 2026-10-16: 7 audited: 4 holds, 3 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 1 grouped row ([audit](audit-facade.md)) | Checklist prepared 2026-10-16; awaiting the user's results (none recorded). No check for the rejected example. |
| [State](state.md) | — (no findings; presented rejected: `AudioManager.bridge`) | — | — <sup>3</sup> | 12 | 7 (0 findings; 7 rejected) | 7 | — (no audit file) | — |
| [Chain of Responsibility](chain-of-responsibility.md) | `BaseWorker` | confirmed | — <sup>3</sup> | 9 | 5 (4 findings: 1 confirmed, 3 confirmed framework-imposed; 1 rejected) | 1 | 2026-10-19: 5 audited: 3 holds, 2 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 1 grouped row ([audit](audit-chain-of-responsibility.md)) <sup>4</sup> | Checklist prepared 2026-10-19; awaiting the user's results (none recorded). |
| [Adapter](adapter.md) | `OutMessageGatewayImp` | confirmed | targeted | 8 | 5 (1 finding: 1 confirmed; 4 rejected) <sup>5</sup> | 4 | 2026-10-20: 5 audited (4 rows + 1 diagram): 5 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows ([audit](audit-adapter.md)) | Checklist prepared 2026-10-20; awaiting the user's results (none recorded). |
| [Observer](observer.md) | `ObservableStorage` | confirmed | targeted | 8 | 2 (2 findings: 1 confirmed, 1 probable; 0 rejected) | 0 | 2026-10-23: 3 audited: 2 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows ([audit](audit-observer.md)) | Checklist prepared 2026-10-23; awaiting the user's results (none recorded). |
| [Strategy](strategy.md) | `RecordingService` | confirmed | targeted | 8 | 3 (3 findings: 1 confirmed, 2 probable; 0 rejected) | 0 | 2026-10-21: 4 audited (3 rows + 1 diagram): 4 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows ([audit](audit-strategy.md)) | Checklist prepared 2026-10-21; awaiting the user's results (none recorded). |
| [Factory Method](factory-method.md) | `ValidationService` | confirmed | targeted | 16 (8 first pass + 8 second pass) | 10 (2 findings: 2 confirmed; 8 rejected) | 8 | 2026-10-21: 2 audited (1 row + 1 diagram): 2 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows ([audit](audit-factory-method.md)) <sup>6</sup> | Checklist prepared 2026-10-21; awaiting the user's results (none recorded). |
| [Singleton](singleton.md) | `DataStore` | confirmed | targeted | 0 (screening not run; 2 noticed candidates, unverified) | 1 (1 finding: 1 confirmed; 0 rejected) | 0 | 2026-10-20: 2 audited (1 row + 1 diagram): 1 holds, 0 reason-imprecise, 0 verdict-wrong, 1 evidence-invalid; 0 grouped rows ([audit](audit-singleton.md)) <sup>7</sup> | Checklist prepared 2026-10-20; awaiting the user's results (none recorded). |
| [Composite](composite.md) | — (not chosen; closest: rejected `Frame`) | — | targeted | 8 | 8 (0 findings; 8 rejected) | 8 | 2026-10-23: 3 audited: 3 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows ([audit](audit-composite.md)) | — |

## Notes
1. `facade.md` does not state a search mode. The log's Patterns Summary describes it as "repo-wide search complete (M1–M8, 2026-10-16)".
2. `facade.md` has no Screening Candidates table. Several Facade rows group more than one class (e.g. the rejected `UsersApp` (class), `PresentationPodHdlrs`, … row), so the counts are rows, not classes.
3. Neither label is used. The file describes a Phase 1 repo-wide ranked screening with ranks 1–5 verified in Phase 2; State also verified ranks 6 and 10 in a follow-up. Neither search stopped at the first confirmed candidate.
4. The audit ran before `BaseWorker` was chosen as presented ("Presented row: none") and while the Netty ESL pipeline row was still `probable (framework-imposed)`. That row was raised to confirmed after the audit.
5. Only rank 1 was verified in rank order. Ranks 2–5 were rejected from a full read during screening ("rejected (screening read)").
6. The audit covers the first pass only (1 Findings row, 0 Rejected rows at the time). The `AbstractOutboundPipelineFactory` row and the 8 second-pass rejections are not audited.
7. The `evidence-invalid` item was one citation, `resources.xml:162`, which should have been `:163`. `singleton.md` now cites `:163`.
