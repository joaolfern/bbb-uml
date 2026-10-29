# Coverage Table — Design Pattern Search

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

Values are taken from each `findings/<pattern>.md` and `findings/audit-<pattern>.md` as of 2026-10-23; the Accepted, Search mode and Audit result columns were re-checked on 2026-10-28. "—" means the value does not exist in those files.

- **Confidence** is the confidence of the presented example's finding row.
- **Screened** is the number of rows in the pattern file's Screening Candidates table(s).
- **Verified** is the number of candidates classified (`confirmed`, `probable`, `hypothesis` or rejected), i.e. Findings rows plus Rejected Candidates rows.
- **Accepted** is the number of Findings rows (Verified − Rejected).
- **Rejected** is the number of Rejected Candidates rows.
- **Search mode** is `full search` (repo-wide screening, not stopped at the first confirmed candidate) or `targeted` (find-pattern-example: ranked screening, verified in rank order, stopped at the first confirmed one).
- **Audit result** gives the `audit-findings` verdict counts, zero counts left out.

| Pattern | Presented example | Confidence | Search mode | Screened | Verified | Accepted | Rejected | Audit result | SonarGraph status |
|---|---|---|---|---|---|---|---|---|---|
| [Facade](facade.md) | `BbbWebApiGWApp` (presented rejected: `RunningMeeting`) | confirmed | full search <sup>1</sup> | — | 68 (19 findings: 8 confirmed, 8 probable, 3 hypothesis; 49 rejected) <sup>2</sup> | 19 | 49 | 4 procedem, 3 com motivo impreciso | Checklist prepared 2026-10-16; awaiting the user's results (none recorded). No check for the rejected example. |
| [State](state.md) | — (no findings; presented rejected: `AudioManager.bridge`) | — | full search <sup>3</sup> | 12 | 7 (0 findings; 7 rejected) | 0 | 7 | — (no audit run) <sup>8</sup> | — |
| [Chain of Responsibility](chain-of-responsibility.md) | `BaseWorker` | confirmed | full search <sup>3</sup> | 9 | 5 (4 findings: 1 confirmed, 3 confirmed framework-imposed; 1 rejected) | 4 | 1 | 3 procedem, 2 com motivo impreciso <sup>4</sup> | Checklist prepared 2026-10-19; awaiting the user's results (none recorded). |
| [Adapter](adapter.md) | `OutMessageGatewayImp` | confirmed | targeted | 8 | 5 (1 finding: 1 confirmed; 4 rejected) <sup>5</sup> | 1 | 4 | 5 procedem | Checklist prepared 2026-10-20; awaiting the user's results (none recorded). |
| [Observer](observer.md) | `ObservableStorage` | confirmed | targeted | 8 | 2 (2 findings: 1 confirmed, 1 probable; 0 rejected) | 2 | 0 | 2 procedem, 1 com motivo impreciso | Checklist prepared 2026-10-23; awaiting the user's results (none recorded). |
| [Strategy](strategy.md) | `RecordingService` | confirmed | targeted | 8 | 3 (3 findings: 1 confirmed, 2 probable; 0 rejected) | 3 | 0 | 4 procedem | Checklist prepared 2026-10-21; awaiting the user's results (none recorded). |
| [Factory Method](factory-method.md) | `ValidationService` | confirmed | targeted | 16 (8 first pass + 8 second pass) | 10 (2 findings: 2 confirmed; 8 rejected) | 2 | 8 | 2 procedem <sup>6</sup> | Checklist prepared 2026-10-21; awaiting the user's results (none recorded). |
| [Singleton](singleton.md) | `DataStore` | confirmed | targeted | 0 (screening not run; 2 noticed candidates, unverified) | 1 (1 finding: 1 confirmed; 0 rejected) | 1 | 0 | 1 procede, 1 com evidência inválida (fixed) <sup>7</sup> | Checklist prepared 2026-10-20; awaiting the user's results (none recorded). |
| [Composite](composite.md) | — (not chosen; closest: rejected `Frame`) | — | targeted | 8 | 8 (0 findings; 8 rejected) | 0 | 8 | 3 procedem | — |

Audit files: [Facade](audit-facade.md), [Chain of Responsibility](audit-chain-of-responsibility.md), [Adapter](audit-adapter.md), [Observer](audit-observer.md), [Strategy](audit-strategy.md), [Factory Method](audit-factory-method.md), [Singleton](audit-singleton.md), [Composite](audit-composite.md).

## Notes
1. `facade.md` does not state a search mode. The log's Patterns Summary describes it as "repo-wide search complete (M1–M8, 2026-10-16)", so it is recorded as full search.
2. `facade.md` has no Screening Candidates table. Several Facade rows group more than one class (e.g. the rejected `UsersApp` (class), `PresentationPodHdlrs`, … row), so the counts are rows, not classes.
3. Neither file uses either label; the log's Patterns Summary calls both "repo-wide screening + top-5 verification (2026-10-19)". Recorded as full search because the file describes a Phase 1 repo-wide ranked screening with ranks 1–5 verified in Phase 2; State also verified ranks 6 and 10 in a follow-up. Neither search stopped at the first confirmed candidate.
4. The audit ran before `BaseWorker` was chosen as presented ("Presented row: none") and while the Netty ESL pipeline row was still `probable (framework-imposed)`. That row was raised to confirmed after the audit.
5. Only rank 1 was verified in rank order. Ranks 2–5 were rejected from a full read during screening ("rejected (screening read)").
6. The audit covers the first pass only (1 Findings row, 0 Rejected rows at the time). The `AbstractOutboundPipelineFactory` row and the 8 second-pass rejections are not audited.
7. The `evidence-invalid` item was one citation, `resources.xml:162`, which should have been `:163` (the `recordingService` bean). Fixed: all three citations in `singleton.md` (the Findings row and checklist item D1) now read `:163`, and no `:162` citation remains outside the audit file and the log's milestone note.
8. There is no `audit-state.md`. The log's State entry says "audit pending", and Next Steps item 6 still asks for the audit-findings run on `state.md`.
