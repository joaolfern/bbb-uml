# Audit — Singleton findings

Audited file: [singleton.md](singleton.md). Detection skill: [`.claude/skills/detect-singleton/SKILL.md`](../.claude/skills/detect-singleton/SKILL.md). Procedure: `.claude/skills/audit-findings/SKILL.md`.

## Date and sampling
- Date: 2026-10-20. Seed: `singleton-2026-10-20`. Audited in a fresh session, not the one that produced `singleton.md`.
- Rows are numbered from 1 in each table, not counting the header or separator rows. Findings has 1 row. Rejected Candidates has 0 rows. The Screening Candidates table is not a findings table and was not sampled.
- Always included: Findings row **1** (`DataStore`). It is the presented row (`Presented = yes`) and the only `confirmed` row. Its diagram [singleton-DataStore.puml](../diagrams/design-patterns/singleton-DataStore.puml) is also audited.
- Remaining Findings rows: none, so no random draw.
- Rejected Candidates: none, so no random draw. The command `python3 -c "import random; random.seed('singleton-2026-10-20'); print(sorted(random.sample(range(1, N+1), k)))"` was not run, because N = 0 in both sections.
- Grouped rows: none.

Audited: F1, F1 diagram.

## Citation check
- `python3 scripts/check_citations.py findings/singleton.md diagrams/design-patterns/singleton-DataStore.puml` reported **0 problem(s)**.
- The script checks only that each file exists and each line is in range. It does not check what the line contains. The independent check found one citation that points at the wrong line. `bigbluebutton-web/grails-app/conf/spring/resources.xml:162` is a blank line (CRLF only). The `recordingService` bean that declares `RecordingServiceFileImpl` is at `:163`. This is recorded under F1 below.
- The diagram passes `python3 scripts/lint_puml.py diagrams/design-patterns/singleton-DataStore.puml` with **0 problem(s)**.

## Independent verification
Each sampled item was given to a fresh `general-purpose` subagent with only three things: the row copied verbatim (with its table header), the path of the detection skill, and read-only access to the repository. The subagents were told not to read anything under `docs-llm/` except the detection skill. The diagram subagent also got the `.puml` path. Dispatch prompts: [`prompts/2026-10-20_16-07_singleton-audit/agents/`](../prompts/2026-10-20_16-07_singleton-audit/agents/). The auditor then checked each result by opening at least one location the subagent cited.

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F1 (presented) | `DataStore` | Findings | evidence-invalid | The verdict and its reasons are supported by the code. `DataStore` is a plain Java class (not a Scala `object`, not a Spring bean) with a private static self-typed field, a private constructor that builds the Hibernate `SessionFactory`, and a lazy, unsynchronized `getInstance()` (no `synchronized`, `volatile` or holder idiom). The only `new DataStore()` in the repo is `:43`. The main-code clients of `getInstance()` are exactly the 3 listed. Besides them there is only the test `RecordingStoreTest`. `bbb-recording-imex/src/main` contains no `Thread`, `Executor`, `synchronized` or `parallel`. `RecordingServiceDbImpl` is referenced nowhere except its own file and `bbb-recording-imex/README.md`. **Failing citation:** the row backs "not wired in Spring" with `resources.xml:162`, which is a blank line. The bean is at `:163`. No other citation in the row shows this sub-claim, so by the skill's definition the result is `evidence-invalid`. The subagent returned `holds` and listed the off-by-one as a minor gap. The auditor raised the result after opening the file. Minor gaps that do not change the verdict: (a) "not wired" is a negative claim. A grep for `RecordingServiceDbImpl` with no hits outside its own file would back it better than a line naming a different bean. (b) The 2 live clients are themselves lazy singletons, so each call site runs once per process. The "≥ 2 clients" signal is met, but only weakly. | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19`, `:23-24`, `:26-28`, `:31-38`, `:41-46`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:31`, `:35`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:35`, `:39`; `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:42`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:11`; `bigbluebutton-web/grails-app/conf/spring/resources.xml:162` (blank), `:163` (bean) |
| F1 diagram | `singleton-DataStore.puml` | Diagram | holds | Every drawn element and arrow has an evidence comment, and each comment points to code that shows it. Attributes `sessionFactory` (`:23`) and static `instance` (`:24`), the private ctor (`:26`), `openConnection` (`:30`) and static `getInstance` (`:41`) match the code. The 9 public operations and their parameter names match the cited lines. The self-association matches the static self-typed field (`:24`) and `new` (`:43`). Both client classes are declared at the cited lines and hold a `DataStore` field, assigned from `getInstance()` and used by their methods, so association arrows are correct. "Clients (2 of 3 shown)" is accurate. Nothing drawn goes beyond the row. Minor gaps that do not change the result: (a) a `' kind:` comment sits between each arrow's `' evidence:` comment and the arrow (3 arrows), but the linter accepts it; (b) the static `logger` (`:21`) is left out of the attribute list, and nothing marks the list as partial; (c) only `getInstance()` shows a return type; (d) the comment that explains why `RecordingServiceDbImpl` is not drawn cites the same wrong `resources.xml:162` as F1. It applies to an element that is not drawn, so it is not counted against the diagram. The subagent stated that `:162` declares the bean. That statement is wrong, and the auditor corrected it. | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:21`, `:23-24`, `:26`, `:30`, `:41`, `:43`, `:48`, `:67`, `:91`, `:118`, `:146`, `:174`, `:202`, `:232`, `:251`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:26`, `:31`, `:35`, `:57`, `:89`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:30`, `:35`, `:39`, `:51`, `:61` |

Auditor verification (opened by the auditor after each subagent returned):
- F1: `DataStore.java:1-50`; grep for `DataStore` in `*.java`/`*.scala`/`*.groovy` outside `docs-llm` (only the 3 main-code clients plus `RecordingStoreTest`); `resources.xml:155-170` and `:162-163` with `cat -A` (`:162` is `^M$`); grep for `RecordingServiceDbImpl` outside `docs-llm` (its own file and `bbb-recording-imex/README.md`); grep for `Thread|Executor|synchronized|parallel` in `bbb-recording-imex/src/main` (no hits); `RecordingApp.java:9-12`.
- F1 diagram: the 9 operation lines of `DataStore.java`; `RecordingImportHandler.java:26`, `:31`, `:35`, `:57`, `:89`; `RecordingExportHandler.java:30`, `:35`, `:39`, `:51`, `:61`; `lint_puml.py` on the diagram (0 problems).

Outside the sample (noted, not counted): the SonarGraph checklist item D1 in `singleton.md` cites the same `resources.xml:162`.

## Summary
**2 audited (1 row + 1 diagram): 1 holds, 0 reason-imprecise, 0 verdict-wrong, 1 evidence-invalid; 0 grouped rows**

F1 is `evidence-invalid`, so the procedure recommends auditing 3 more rows from the same section. Findings has no other rows, so no further audit is possible. The defect is one citation, one line off (`resources.xml:162` → `:163`). The `confirmed` verdict is not affected. Correcting it is the user's decision. The same line is also cited in F1, in checklist item D1 and in the diagram's evidence comment.


---

# Audit — Singleton, full-search rows (2026-12-07)

Independent audit with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-singleton](../.claude/skills/detect-singleton/SKILL.md). Run by session `db11cea9-0db8-400e-9749-238ba62709b9` (main session claude-opus-5-5, account 1), which did not produce these rows. Fresh subagents (`general-purpose`, model `opus` requested; actual model claude-opus-5-5 for all), each given only a file holding its row verbatim, the skill path and read access to `bbb-source/` (the row file content is inlined in each dispatch record). Dispatch prompts: [prompts/2026-12-06_15-57_cor-final-week-handoff/agents/](../prompts/2026-12-06_15-57_cor-final-week-handoff/agents/) (`03_2026-12-07_06-3*_dispatch-audit-singleton-*`). Grouped rows: the auditor checked the first class named.

## Date
2026-12-07 (sampling seed dated 2026-12-06, the day the audits were planned).

## Sampling
- Always included: Findings row 1 `DataStore` (`Presented: yes`, with its diagram) and the 14 other `confirmed` rows (15 in total).
- Remaining Findings rows: 14 (`probable`), numbered 1–14 in table order: `python3 -c "import random; random.seed('singleton-2026-12-06'); print(sorted(random.sample(range(1, 14+1), 3)))"` → `[10, 13, 14]`.
- Rejected Candidates: 47 rows: `python3 -c "import random; random.seed('singleton-2026-12-06'); print(sorted(random.sample(range(1, 47+1), 3)))"` → `[38, 42, 46]`.
- Grouped: rejected row 46.

## Citation check
`python3 scripts/check_citations.py findings/singleton.md diagrams/design-patterns/singleton-DataStore.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| A1 | `DataStore` | Findings (presented) | holds | Private constructor, static self field, lazy unsynchronized `getInstance()`; three clients; only `new DataStore()` inside the class; `RecordingServiceDbImpl` dormant. | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:24`, `:41-46`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35` |
| A1 diagram | `singleton-DataStore.puml` | Diagram | holds | Self-association by the static field and three client associations by fields are right. Style nit: operation signatures omit return types and list parameter names, against the signature rule in CLAUDE.md. | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:24`, `:43`; `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:38` |
| A2 | `DatabaseConnection` | Findings | holds | Scala `object` holding the Slick pool, a queue and an `AtomicBoolean`; 51 clients. Minor: its own `ActorSystem` line is not cited. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/DatabaseConnection.scala:13`, `:18`, `:26` |
| A3 | `ClientSettings` | Findings | holds | Scala `object` with two `var`s written once at boot; two clients use the access point. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:10-14`, `:90-108`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:73` |
| A4 | `ColorPicker` | Findings | holds | Scala `object` with a mutable per-meeting index; 4 call sites. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/ColorPicker.scala:3`, `:6` |
| A5 | `VoiceApp` | Findings | holds | Scala `object` with two mutable registries, unsynchronized. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:22-25` |
| A6 | `config` module (shared-notes) | Findings | holds | Module-private loader evaluated once, default export of the merged configuration; 9 importers. | `bbb-shared-notes-server/src/config/index.ts:30`, `:42` |
| A7 | `common/singleton.ts` registry | Findings | holds | Module-level maps and counter exported by reference; 3 clients. Minor: client citations are import lines. | `bbb-shared-notes-server/src/common/singleton.ts:4-6`, `:13-17` |
| A8 | `Settings` | Findings | holds | Unexported class, lazy module-level holder, accessor `getSettingsSingletonInstance`; only one `new Settings(`; 46 client files; deliberate. | `bigbluebutton-html5/imports/ui/services/settings/index.js:8`, `:120-126` |
| A9 | `Auth` | Findings | holds | Unexported class, one instance exported; 60 importers. | `bigbluebutton-html5/imports/ui/services/auth/index.js:18`, `:253-254` |
| A10 | `AudioManager` | Findings | holds | Unexported class, one instance exported; 20 importers. | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`, `:1632-1633` |
| A11 | `ConnectionStatus` | Findings | holds | Unexported class with reactive state, one instance exported; 29 importers. | `bigbluebutton-html5/imports/ui/core/graphql/singletons/connectionStatus.ts:29`, `:320-322` |
| A12 | `GrahqlSubscriptionStore` | Findings | holds | Unexported class caching subscriptions, one instance exported. Minor: the `AudioManager` client has no line in the row. | `bigbluebutton-html5/imports/ui/core/singletons/subscriptionStore.ts:28`, `:119`; `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:350` |
| A13 | `MeetingStaticDataStore` | Findings | holds | Unexported class with mutable data, one instance exported; 7 importers. | `bigbluebutton-html5/imports/ui/core/singletons/meetingStaticData.ts:3`, `:37` |
| A14 | `ApolloContextHolder` | Findings | holds | Unexported class holding the Apollo client and link, one instance exported; 5 importers. | `bigbluebutton-html5/imports/ui/core/graphql/apolloContextHolder/apolloContextHolder.ts:4`, `:42` |
| A15 | `IntlHolder` | Findings | holds | Unexported class, one instance exported; 3 clients. Minor: the settings-service client has no line in the row. | `bigbluebutton-html5/imports/ui/core/singletons/intlHolder.ts:3`, `:15`; `bigbluebutton-html5/imports/ui/components/settings/service.js:16` |
| Remaining 10 | `BigBlueButton.logger` | Findings | holds | `probable` fits: lazy access point but a public setter that 26 calls use; one instance only by convention. Minor counts: 33 `.rb` files including the definer; 26 setter calls in 24 files. | `record-and-playback/core/lib/recordandplayback.rb:77-79`, `:84-90` |
| Remaining 13 | `ModalController` | Findings | holds | `probable` fits: unexported class, one instance, but only one client of the access point (`useModalRegistration`). | `bigbluebutton-html5/imports/ui/core/singletons/modalController.tsx:56`, `:184`, `:212` |
| Remaining 14 | `liveKitRoom` | Findings | holds | `probable` fits: one module-level instance of a third-party class with a public constructor. Minor: 11 of the 12 importers import `liveKitRoom`. | `bigbluebutton-html5/imports/ui/services/livekit/index.ts:12` |
| Rejected 38 | `WorkerStarter` | Rejected Candidates | holds | Exported class with a public constructor, instantiated 4 times. | `bbb-export-annotations/lib/utils/worker-starter.js:33-35`; `bbb-export-annotations/master.js:53` |
| Rejected 42 | `BigBlueButton.redis_publisher` | Rejected Candidates | holds | Getter only returns the slot; public setter; a new wrapper on every worker. Minor: other `RedisWrapper.new` sites are not cited. | `record-and-playback/core/lib/recordandplayback.rb:92-98`, `:255-261` |
| Rejected 46 (grouped) | `ObservableStorage` / `getStorageSingletonInstance` | Rejected Candidates | holds | Exported class with a public constructor, instantiated 3 times; the getter caches one of two existing instances. | `bigbluebutton-html5/imports/ui/services/storage/observable.ts:8`, `:15`; `bigbluebutton-html5/imports/ui/services/storage/index.ts:5-13` |

Each result was checked in the main session by opening at least one cited location.

## Summary
22 audited (21 rows + 1 diagram): 22 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 1 grouped row

Optional fixes for the user (not applied): add the missing client lines (`GrahqlSubscriptionStore`, `IntlHolder`, `DatabaseConnection` `ActorSystem`); correct the `BigBlueButton.logger` counts; give `singleton-DataStore.puml` return types and `...` parameters per the signature rule.
