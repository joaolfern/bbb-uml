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


---

# Audit — Singleton, diagrams of the confirmed rows (2026-12-09)

Independent audit of the diagram part of the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-singleton](../.claude/skills/detect-singleton/SKILL.md). Run by session `363268f5-9067-407c-8938-e6cd0c6efc04` (main session claude-opus-5-5, account 1), which did not draw these diagrams (they were drawn in the session of [handoff 2026-12-09_21-39](../plans/handoffs/2026-12-09_21-39_diagram-every-confirmed-finding.md)). One fresh `general-purpose` subagent per diagram (model `opus` requested; recorded as `opus` in `session.md`), given only an instructions file holding the findings row verbatim, the `.puml` path, the detection-skill path and read access to `bbb-source/` (told not to read findings/, the log, prompts/, plans/ or other diagrams). Dispatch prompts: [../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/](../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/) (`01_2026-12-09_21-50-37_dispatch-audit-<diagram>-<agentId>.md`, each with the instructions file inlined); reports: `01_*_report-<agentId>.md` in the same folder. Each result was checked by the main session by opening at least one cited location.

## Date and sampling
2026-12-09. No random draw: the task covers all 14 diagram(s) added on 2026-12-09 for `confirmed` rows. The rows themselves are not re-audited here (see the earlier sections of this file). Nothing was fixed in this session.

## Citation check
`python3 scripts/check_citations.py findings/singleton.md diagrams/design-patterns/singleton-*.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| `DatabaseConnection` | `singleton-DatabaseConnection.puml` | Diagram | evidence-invalid | Object, `db`/`queue`/`isProcessing`, operations and 7 of 8 clients are right. The `BigBlueButtonActor` element cites the companion `object` at `:25`; the caller of `DatabaseConnection.initialize()` (`:76`) is `class BigBlueButtonActor` at `:36`. The omitted line `CaptionTypes` names the wrong object (the client in that file is `CaptionDAO`, `:31`/`:36`). "8 of 52" is right; the row's "51 files" is wrong (52 client files; the object never prefixes itself). | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:25`, `:36`, `:76`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/CaptionDAO.scala:36` |
| `ClientSettings` | `singleton-ClientSettings.puml` | Diagram | reason-imprecise | Object, two `var`s, 9 signatures and 8 clients (8 of 20) all verified. The `Clients (8 of 20 shown)` package has no evidence comment; two public operations (`:138`, `:147`) are neither drawn nor listed as omitted; the diagram draws 6 clients the row does not name, and the row's "~25 more files" should be 18. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:10`, `:11`, `:14`, `:138`, `:147`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:73` |
| `ColorPicker` | `singleton-ColorPicker.puml` | Diagram | holds | Object `:3`, state `:6` changed at `:12`/`:17`, both operations and all 4 clients (direct calls) match. Minor: one evidence comment covers the class and its members; `colors` (`:4`) is drawn but not named in the row. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/ColorPicker.scala:3`, `:6`, `:8`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:274` |
| `VoiceApp` | `singleton-VoiceApp.puml` | Diagram | reason-imprecise | Object, registries, 7 operations and 8 of 21 clients all verified. Three drawn clients are not in the row (`MuteUserCmdMsgHdlr`, `UserJoinedVoiceConfEvtMsgHdlr`, `UserLeftVoiceConfEvtMsgHdlr`); "7 of 25 operations" appears only in a comment, not in rendered text. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:22`, `:24-25`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/users/MuteUserCmdMsgHdlr.scala:54` |
| `config` module (shared-notes) | `singleton-config.puml` | Diagram | holds | Unexported `loadConfig` `:30`, `export default loadConfig()` `:42`, all 9 importers drawn with correct read sites. Cosmetic: 3 client labels drop their directory prefix. | `bbb-shared-notes-server/src/config/index.ts:30`, `:42` |
| `common/singleton.ts` registry | `singleton-connection-registry.puml` | Diagram | reason-imprecise | Members, visibilities and 3 of 3 clients match. The `Clients` package has no evidence comment. Row (not diagram): "module-private bindings" is wrong; both maps are exported (`:13-16`), only `connectionCounter` is private. | `bbb-shared-notes-server/src/common/singleton.ts:4-6`, `:13-17` |
| `Settings` | `singleton-Settings.puml` | Diagram | reason-imprecise | Lazy holder, accessor, «create» and 8 of 45 clients verified. The constructor is drawn `+ Settings(...)` although the class is not exported, which hides the module-private mechanism. Row: "46 files" includes the defining module; 45 clients. | `bigbluebutton-html5/imports/ui/services/settings/index.js:8`, `:120-128` |
| `Auth` | `singleton-Auth.puml` | Diagram | holds | Unexported class, single `new Auth()` `:253`, default export `:254`, all drawn members and 8 of 60 clients (diffed against the grep) verified. Minor: "accessors: 5 of 23 shown" counts members, not accessors; partial view not stated in rendered text. | `bigbluebutton-html5/imports/ui/services/auth/index.js:18`, `:253-254` |
| `AudioManager` | `singleton-AudioManager.puml` | Diagram | reason-imprecise | Class, instance, 8 operations and 8 of 20 clients verified. `transferCall() : Promise` is wrong for the LiveKit bridge, which returns `boolean`; the comment "8 of 71 members" does not match any count of the class (72 without the constructor). | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`, `:729`, `:1632-1633`; `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:1424` |
| `ConnectionStatus` | `singleton-ConnectionStatus.puml` | Diagram | reason-imprecise | Class, 3 attributes, 6 operations and 8 of 29 clients verified. The comment says "6 of 43 operations"; the class has 38 public methods. Row: `grep "new ConnectionStatus("` also matches a Playwright test class of the same name. | `bigbluebutton-html5/imports/ui/core/graphql/singletons/connectionStatus.ts:29`, `:320-322` |
| `GrahqlSubscriptionStore` | `singleton-GrahqlSubscriptionStore.puml` | Diagram | reason-imprecise | Class, instance and 3 clients verified. `Clients` package has no evidence comment; attribute and `makeSubscription` drop their type arguments (`ReactiveVar<SubscriptionStructure>`, generic `<T>`); client drawn as module `audio-manager` while the row names `AudioManager`. | `bigbluebutton-html5/imports/ui/core/singletons/subscriptionStore.ts:28`, `:30`, `:32`, `:119` |
| `MeetingStaticDataStore` | `singleton-MeetingStaticDataStore.puml` | Diagram | reason-imprecise | Class, 4 operations, instance and all 7 clients verified. `data : MeetingStaticData` drops `\| null`, on which `hasData()` depends. | `bigbluebutton-html5/imports/ui/core/singletons/meetingStaticData.ts:4`, `:26`, `:37` |
| `ApolloContextHolder` | `singleton-ApolloContextHolder.puml` | Diagram | reason-imprecise | Class, 6 operations, instance and 5 clients verified. `client` and `link` drop `\| null` (both start null; getters throw while null). | `bigbluebutton-html5/imports/ui/core/graphql/apolloContextHolder/apolloContextHolder.ts:5`, `:7`, `:42` |
| `IntlHolder` | `singleton-IntlHolder.puml` | Diagram | reason-imprecise | Class, instance and 3 clients verified. `intl : IntlShape` and `getIntl() : IntlShape` drop `\| null`. | `bigbluebutton-html5/imports/ui/core/singletons/intlHolder.ts:4`, `:10-11`, `:15` |

## Summary
14 audited (14 diagrams): 3 holds, 10 reason-imprecise, 0 verdict-wrong, 1 evidence-invalid; 0 grouped rows. Every Singleton verdict holds.

The skill asks for 3 more audits from the same section after an `evidence-invalid`; the Diagram section has no unaudited confirmed diagram left (`singleton-DataStore.puml` was audited 2026-10-20 and 2026-12-07), so none is possible.

## Proposed fixes (applied 2026-12-09)
**Applied:** all proposed fixes applied 2026-12-09 (account 1, session `ea26533b`, claude-opus-5-5): `DatabaseConnection` client cited to the class `:36`, omitted `CaptionDAO`; evidence comments on the `Clients` packages of ClientSettings, connection registry and GrahqlSubscriptionStore; ClientSettings draws the two list getters `:138`, `:147`; `- Settings(...)`; `| null` on MeetingStaticDataStore, ApolloContextHolder and IntlHolder; GrahqlSubscriptionStore type arguments and client `AudioManager` (class `:71`); `transferCall() : Promise | boolean`; counts re-verified (AudioManager 8 of 72 members, ConnectionStatus 6 of 38, VoiceApp 7 of 25, Auth 5 of 12 properties and 4 of 6 operations), now shown in rendered text as class-body separators; rows: DatabaseConnection 52, ClientSettings 18 (drawn clients named with call lines), VoiceApp 8 clients with call lines, registry maps exported, Settings 45, ConnectionStatus grep restricted to `bigbluebutton-html5`, GrahqlSubscriptionStore client named as the `AudioManager` class.

**Verified 2026-12-09** (account 2, session `ca2da349`, fresh `general-purpose` subagent on opus; main session claude-opus-5-5 re-opened `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:729-731` and recounted AudioManager): every claim is in the diff; 22 correct, 1 evidence-invalid, 0 imprecise. **Fixed:** `singleton-AudioManager.puml` "8 of 72 members" → "8 of 73" (`grep -cE '^  (static |async |get |set )?NAME\('` over `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:72-1629` gives 74 class-level methods and accessors, get/set counted separately, minus the constructor; 67 if same-name get/set pairs are merged). Listed, not fixed: `transferCall`'s Promise is created in `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:165` (`trackTransferState`), not at `sfu-audio-bridge.js:467`; `ApolloContextHolder` still drops the `<NormalizedCacheObject>` type argument (pre-existing).

Diagrams:
- `singleton-DatabaseConnection.puml`: cite `BigBlueButtonActor.scala:36` (class) for the `BigBlueButtonActor` element; `' omitted: CaptionTypes` → `CaptionDAO`.
- `singleton-ClientSettings.puml`, `singleton-connection-registry.puml`, `singleton-GrahqlSubscriptionStore.puml`: add an evidence comment above the `Clients` package (or drop the package). ClientSettings: draw or `' omitted:` the two operations at `:138`, `:147`.
- `singleton-Settings.puml`: constructor `- Settings(...)` (module-private).
- Nullable types: `MeetingStaticDataStore.data`, `ApolloContextHolder.client`/`link`, `IntlHolder.intl`/`getIntl()` → add `| null`.
- `singleton-GrahqlSubscriptionStore.puml`: `Record<string, ReactiveVar<SubscriptionStructure>>`, `makeSubscription<T>(...) : ReactiveVar<SubscriptionStructure<T>>`.
- `singleton-AudioManager.puml`: `transferCall(...) : Promise | boolean` (or drop it); fix the "8 of 71" count.
- `singleton-ConnectionStatus.puml`: "6 of 43" → "6 of 38".
- Partial member lists (`VoiceApp`, `Auth`, `AudioManager`, `ConnectionStatus`): state "N of M shown" in rendered text, as CLAUDE.md asks of partial views (now only in comments).
Findings rows (`findings/singleton.md`):
- `DatabaseConnection`: "52 files incl. itself / 51 clients" → 52 client files.
- `ClientSettings`: "~25 more files" → 18; name the drawn clients.
- `VoiceApp`: add the 3 drawn clients and the call lines of `VoiceConfRunningEvtMsgHdlr`, `HandlerHelpers`, `MeetingActor`.
- `common/singleton.ts`: the maps are exported bindings; only `connectionCounter` is module-private.
- `Settings`: 46 → 45 clients.
- `ConnectionStatus`: restrict the `new ConnectionStatus(` grep to `bigbluebutton-html5`.
- `GrahqlSubscriptionStore`: client `AudioManager` vs drawn `audio-manager` module (align one).

## Snippet audit 2026-12-09
Plan step 6 of [plans/2026-12-09-system-wide-snippets.md](../plans/2026-12-09-system-wide-snippets.md). Auditor: fresh `general-purpose` agent, model opus (requested; the agent reports claude-opus-5-5), account 2, dispatched from main session claude-opus-5-5, which did not produce the snippets; dispatch and report in `prompts/2026-12-09_23-29_system-wide-snippets-steps-0-5/agents/` (`*-a6b34875e079bd984*`). The main session reopened `bbb-shared-notes-server/src/redis/sender.ts:58`, `bbb-shared-notes-server/src/express/websocket-api.ts:49`, `bbb-shared-notes-server/src/express/rest-api.ts:50`, `bbb-graphql-middleware/config/Config.go:88-112`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:103`, `:108`, `:111`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:625`, `:829`, and re-counted `BigBlueButton.logger` (33 `.rb` files including the module). Fixes applied 2026-12-10.

Checker: 28 files, 0 errors, 0 warnings.

Verdicts: 22 holds, 6 reason-imprecise, 0 evidence-invalid, 0 verdict-wrong.

| Snippet | Tier | Verdict | Reason |
|---|---|---|---|
| [singleton-ClientSettings.md](snippets/singleton-ClientSettings.md) | 1 | reason-imprecise | Part 5 said the other 6 clients use it "the same way" as `RunningMeeting`; they call stateless lookups on a map they pass in (`ClientSettings.scala:111`). Claim stands on `Boot` (write) and `RunningMeeting` (read). Description fixed. |
| [singleton-VoiceApp.md](snippets/singleton-VoiceApp.md) | 1 | reason-imprecise | Part 4: only 3 of the 6 other clients reach the registries; `muteUserInVoiceConf` (`VoiceApp.scala:829`), `toggleUserAudioInVoiceConf` (`:625`), `removeUserFromVoiceConf` do not. Description fixed. |
| [singleton-BigBlueButton-logger.md](snippets/singleton-BigBlueButton-logger.md) | 2 (probable) | reason-imprecise | "33 files" counted the module itself: 32 `.rb` clients + 7 extensionless/`.rb.example` scripts. Row fixed. |
| [singleton-Config-GetConfig.md](snippets/singleton-Config-GetConfig.md) | 2 (probable) | reason-imprecise | "no other instantiation" missed the temporary `var config Config` (`bbb-graphql-middleware/config/Config.go:101`), merged into the instance (`:97`). Row evidence completed. |
| [singleton-hocuspocus.md](snippets/singleton-hocuspocus.md) | 2 (probable) | reason-imprecise | The triage said the snippet shows the calls `websocket-api.ts:49`, `rest-api.ts:50`; it showed only imports. Calls added to parts 2–3. |
| [singleton-publisher.md](snippets/singleton-publisher.md) | 2 (probable) | reason-imprecise | `redis/sender` is a real client, not a forwarder: it builds the message and calls `publish` (`sender.ts:58`). Row and part 3 fixed, call added. |
| the other 22 (ApolloContextHolder, AudioManager, Auth, BigBlueButton-read_props, Boot-eventBus, ColorPicker, ConnectionStatus, DatabaseConnection, GlobalCacheLocks, GrahqlSubscriptionStore, IntlHolder, MeetingStaticDataStore, ModalController, RecordingExportHandler, RecordingImportHandler, Settings, TimerSingleton, config, connection-registry, liveKitRoom, pool-postgresqlDB, redisClient) | 1 and 2 | holds | Single instantiation, access point and clients verified per snippet; details in the agent's report. |

Open point (`hocuspocus`, `publisher`: move to confirmed?): agreed with the producing session, neither moves. `hocuspocus` is an instance of an exported third-party class (`bbb-shared-notes-server/src/hocuspocus/index.ts:1`), so uniqueness is by convention; `publisher` has one client and the same factory builds a second Redis client in another role (`bbb-shared-notes-server/src/redis/subscriber.ts:19`).

No confidence change.
