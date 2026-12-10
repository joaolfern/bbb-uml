# Audit — Facade findings

Audited file: [facade.md](facade.md). Detection skill: [`.claude/skills/detect-facade.md`](../.claude/skills/detect-facade.md). Procedure: `.claude/skills/audit-findings/SKILL.md`.

## Date and sampling
- Date: 2026-10-16. Seed: `facade-2026-10-16`.
- Rows numbered from 1 in each table, not counting the header or separator rows. Findings has 19 rows (facade.md lines 62–80), and Rejected Candidates has 48 rows (lines 86–133).
- Findings: `python3 -c "import random; random.seed('facade-2026-10-16'); print(sorted(random.sample(range(1, 19+1), 3)))"` gives **[5, 10, 11]**.
- Rejected Candidates: `python3 -c "import random; random.seed('facade-2026-10-16'); print(sorted(random.sample(range(1, 48+1), 3)))"` gives **[20, 22, 46]**.
- Presented row (`Presented = yes`): Findings row **4** (`BbbWebApiGWApp`). It is always included.
- Grouped row: Rejected row 46 lists 7 classes. `python3 -c "import random; random.seed('facade-2026-10-16'); print(sorted(random.sample(range(1, 7+1), 1)))"` gives **[3]**, which is `VoiceConferenceService`.

Audited rows: F4, F5, F10, F11, R20, R22, R46.

Note (2026-10-16, after this audit): the `RunningMeeting`, `LiveMeeting` row was split into two rows, so rejected row R46 is now row 47 in `facade.md`.

## Citation check
- `python3 .claude/scripts/check_citations.py findings/facade.md` reported **0 problem(s)**.
- The script does not cover comma-list citations, so those in the sampled rows were checked by hand:
  - `PresentationService.groovy:175,188` is correct (`processDocument`, `sendDocConversionFailedOnMimeType`).
  - `MeetingService.java:624,636` is correct (`storeService.addBreakoutRoom`, `storeService.recordMeetingInfo`).
  - `MeetingService.java:332,337`: `:332` is correct. `:337` points at a parameter line of the second `sendPresentationUploadMaxFilesizeMessage` signature, and the `notifier.sendUploadFileTooLargeMessage` call is at `:338`. This is a one-line offset inside the cited method. It is recorded here and not counted as `evidence-invalid` (see row F5).
- The script only checks that each file exists and each line is within range. It does not check what the line contains. The subagents checked content (see the table).

## Independent verification
Each sampled row was given to a fresh `general-purpose` subagent with only three things: the row copied verbatim (with its table header), the path of the detection skill, and read-only access to the repository. The subagents were told not to read anything under `docs-llm/` except the detection skill. They received the skill's Step 3 instructions (open every citation, check the verdict against the signals and reject rules, check that the reason applies to this class, and return holds / reason-imprecise / verdict-wrong / evidence-invalid with `path:line`). The auditor then checked each result by opening at least one location the subagent cited.

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F4 (presented) | `BbbWebApiGWApp` | Findings | holds | The constructor wires the buses, actors and Redis classes. The public methods only build messages with `MsgBuilder` and publish them on the bus, send them with `msgSender`, or delegate to `redisStorage`. There are 7 real clients outside the subsystem, and grep finds no back-dependency. The bypass through a separate `RedisStorageService` bean is correct. Minor imprecisions: (a) "outbound messaging" also covers inbound actors (`WebRedisSubscriberActor`, `ReceivedJsonMsgHdlrActor`); (b) `resources.xml:92` is the bean definition, and `SupportedDocumentFilter` and `OfficeToPdfConversionSuccessFilter` are not Spring-injected (they are created with `new` in `DocumentConversionServiceImp`, which passes the facade in); (c) the own-logic list leaves out the logout-URL `require` at `:324`. None of these changes the verdict. | `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:24`, `:307-308`, `:324`, `:371`, `:453`; `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionServiceImp.java:87`, `:93`; `bigbluebutton-web/grails-app/conf/spring/resources.xml:92` |
| F5 | `DocumentConversionServiceImp` | Findings | reason-imprecise | The Facade verdict and `confirmed` hold: the class coordinates 5 public pipeline classes, there is no back-dependency, and 2 clients are wired by Spring. "Own logic: file-type routing only" is wrong. The class also returns early when the upload failed, creates and calls `ClamavClient` itself and deletes files when a virus is found, builds analytics log maps, and builds the `DocConversionRequestReceived` message. `:80` calls the private `sendDocConversionRequestReceived` (the notifier call is at `:198`). `MeetingService.java:337` is one line before the bypass call at `:338`. Caveat: `PresentationUrlDownloadService` is in the same package as the facade. | `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionServiceImp.java:52-58`, `:62-76`, `:80`, `:111-124`; `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:338` |
| F10 | screenshare `service` module | Findings | reason-imprecise | The Facade verdict holds: `shareScreen` coordinates the bridge service, `MediaStreamUtils` and the bridge, this module is the only importer of `bridge/index.js` (strong signal), and the "8 outside clients" count is exact. The skill's wording still supports `confirmed`. However, the row describes the own logic as just bridge selection and termination handling. The module also holds mutable state (a module-level bridge and 3 Apollo reactive vars plus setters), GraphQL-backed hooks, DOM `setSinkId` logic and stats filtering. The back-dependency goes into exactly this state. It is a Facade combined with a state holder, which brushes the "state management" reject rule. | `bigbluebutton-html5/imports/ui/components/screenshare/service.js:16`, `:59-61`, `:63-85`, `:290-319`, `:321-369`, `:414-437`; `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:5` |
| F11 | `FreeswitchApplication` | Findings | reason-imprecise | The Facade verdict and `probable` hold: there is one operational client (`RxJsonMsgHdlrActor` through `RxJsonMsgDeserializer`, 14 calls), no concrete back-dependency, and it coordinates `ConnectionManager` and `DelayedCommandSenderService`. The stated fact "15 `FreeswitchCommand` subclasses" is wrong. `actions/` has 17 subclasses, and the dispatch chain routes 16 of them (16 `instanceof` checks); no reading of the count gives 15. All cited lines are correct. | `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/FreeswitchApplication.java:43`, `:126-129`, `:185-233`, `:210-213`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/` (17 `extends FreeswitchCommand`) |
| R20 | `BigBlueButton::Resque::BaseWorker` | Rejected | holds | It implements the Resque contract (`@queue`, `self.perform`), and its instance `perform` is a Template Method skeleton (`yield` plus `schedule_next_step`) that 6 subclasses fill. It contains its own dispatch (`case @step_name`), metadata parsing, and pipeline scheduling with reflective `Resque.enqueue`. Its dependencies are Resque, the filesystem, Redis and `Events`. Both the significant-logic rule and the spread-dependencies rule apply. | `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb:39-58`, `:99-119`, `:140-175` |
| R22 | `websrv.ConnectionHandler` | Rejected | holds | It is a `net/http` handler function containing an origin check, connection, user and rate limits, writes and deferred deletes on the `BrowserConnections` registry, re-creation loops for the Hasura and gql-actions clients, and a bbb-web auth retry loop of up to 6 attempts. Its calls reach browser I/O, Hasura, actions, bbb-web, akka-apps and Redis. Minor: the origin check (`:69-79`) is outside the cited ranges. "God Class" is said of a Go function. | `bbb-graphql-middleware/internal/websrv/connhandler.go:42`, `:84-95`, `:178-230`, `:403-415` |
| R46 (grouped) | `VoiceConferenceService` (1 of 7) | Rejected | holds | It is a message translator: each `IVoiceConferenceService` callback builds a header, body, envelope and message, serializes them, and publishes on one Redis channel. Besides `RedisPublisher`, its only other collaborator is `HealthzService`, which is unrelated and used only by 2 health methods. It does not coordinate a cohesive subsystem. "Message translator" is one of the row's listed categories. | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:12-14`, `:63-76`, `:290`, `:297` |

Auditor verification (opened by the auditor after each subagent returned):
- F4: `BbbWebApiGWApp.scala:24`, `:307-308`, `:324`, `:371`, `:453`; `resources.xml:92`; `DocumentConversionServiceImp.java:87`, `:93`.
- F5: `DocumentConversionServiceImp.java:51-85`; `MeetingService.java:332-338`.
- F10: `service.js:16`, `:59-61`, `:290-293`; importer grep (8 outside files plus the 2 bridges plus internal `screenshare/component.jsx`); `bridge/index.js` imported only by `service.js:5`.
- F11: 17 `extends FreeswitchCommand` in `actions/`; 16 `instanceof` in `FreeswitchApplication.java`; `:126-129`, `:210-213`.
- R20: `base_worker.rb:39-58`, `:99-104`, `:140-175`.
- R22: `connhandler.go:42`, `:84-95`, `:178-196`, `:400-416`.
- R46: `VoiceConferenceService.scala:12-14`, `:63-76`, `:288-298`.

## Summary
**7 audited: 4 holds, 3 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 1 grouped row**

No row is `verdict-wrong` or `evidence-invalid`, so no follow-up sample is required. Common issue: the "Own logic" descriptions in accepted rows (F5, F10) understate the state and conditional logic the classes hold, and two citations have small line offsets (`DocumentConversionServiceImp.java:80`, `MeetingService.java:337`).

## Deviations from the procedure
- The subagent dispatch prompts were not saved under `prompts/<input>/agents/`. The audit's independence rules forbid touching `prompts/` and any file other than this one and the log's Facade line. Each prompt contained only the elements listed under "Independent verification" above.
- Independence slip: while locating the Facade line in `REVERSE_ENGINEERING_LOG.md`, the auditor ran a `grep "Facade"` over the whole log. That printed matching lines from other sections (Current Status, Architectural Findings, Technical Debt, Open Threads, Next Steps). The subagents never saw this content. Every result above rests on the cited source lines, which were re-opened by the auditor.

## Snippet audit 2026-12-09
Plan step 6 of [plans/2026-12-09-system-wide-snippets.md](../plans/2026-12-09-system-wide-snippets.md). Auditor: fresh `general-purpose` agent, model opus (requested), account 2, dispatched from main session claude-opus-5-5, which did not produce the snippets; stopped by the account's usage limit and resumed with SendMessage on 2026-12-10; dispatch and report in `prompts/2026-12-09_23-29_system-wide-snippets-steps-0-5/agents/` (`*-a6790ea22e8415fec*`). The main session reopened `record-and-playback/core/lib/recordandplayback/generators/audio.rb:27-31` (CRLF; `class AudioEvents` at `:29`), `bigbluebutton-html5/imports/startup/client/logger/index.ts:4`, `:8`, `:48`, `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:43-44`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/RemovePresentationPodPubMsgHdlr.scala:34`, `:40`, counted 17 `extends FreeswitchCommand` in `akka-bbb-fsesl`, and grepped `SocketClient(` (only `bbb-fsesl-client/src/test/java/org/freeswitch/esl/client/outbound/SocketClientTest.java`). Fixes applied 2026-12-10.

Checker: 18 files, 0 errors, 0 warnings.

| Snippet | Tier | Verdict | Reason |
|---|---|---|---|
| [facade-AudioProcessor.md](snippets/facade-AudioProcessor.md) | 1 | evidence-invalid | The triage moved `AudioEvents` to `record-and-playback/core/lib/recordandplayback/generators/audio.rb:28`, which is `module BigBlueButton`; the class is at `:29`. Row, triage bullet and part 5 restored to `:29`; diagram drew `AudioEvents` as `<<module>>`: stereotype removed, evidence comment added. Claim stands. |
| [facade-AudioService.md](snippets/facade-AudioService.md) | 2 (probable) | reason-imprecise | Participant `input-stream-live-selector/service.ts` not shown: part 3 extended to `bigbluebutton-html5/imports/ui/components/audio/service.js:2-13`. |
| [facade-Client.md](snippets/facade-Client.md) | 2 (probable) | reason-imprecise | "Entry point" Javadoc is `Client.java:44`, not `:43`. Row fixed. |
| [facade-FreeswitchApplication.md](snippets/facade-FreeswitchApplication.md) | 2 (probable) | reason-imprecise | 17 `FreeswitchCommand` subclasses, not 15. Row and part 5 fixed. |
| [facade-LoggerFactory.md](snippets/facade-LoggerFactory.md) | 1 | reason-imprecise | Default console stream is the third-party `ConsoleFormattedStream` (`logger/index.ts:4`, `:48`); the local class is used only with `DETAILED_LOGS`. Row, part 10 (now shows the selection) and diagram (third-party class and its «create» added) fixed. Claim stands. |
| [facade-PresentationPodsApp.md](snippets/facade-PresentationPodsApp.md) | 2 (probable) | reason-imprecise | Parts presented the two operations with no caller as the delegation; live delegation `getPresentationPod` (`PresentationPodsApp.scala:24-26`, 13 calls) added as a part, the two others marked "(no caller)"; row evidence gains the no-caller fact and the use-and-bypass example `RemovePresentationPodPubMsgHdlr.scala:34`, `:40`. |
| [facade-RedisStorageService.md](snippets/facade-RedisStorageService.md) | 1 | reason-imprecise | "No Lettuce use elsewhere" false: 5 other files import `io.lettuce`, but only publish/subscribe, which the facade does not offer; no bypass. Row fixed. |
| [facade-SocketClient.md](snippets/facade-SocketClient.md) | 2 (hypothesis) | verdict-wrong | Usage is verified absent, not unverified: the only caller is test code. Proposed: move to Rejected Candidates. User decision 2026-12-10: kept as hypothesis. |
| the other 10 (ApiService, DataStore, DocumentConversionServiceImp, HasuraClient, PluginsEngineManager, RecordingImportHandler, ResponseBuilder, ScreenshareService, ValidationService, process_webcam_videos) | 1 and 2 | holds | Delegation, clients and absence of bypass verified per snippet; details in the agent's report. |

Open point (`PresentationPodsApp`): agreed it stays probable; read and create operations have clients and still coordinate factory and manager. The no-caller fact now sits in the row itself.

Consistency question raised (not a verdict): `AudioProcessor` is `confirmed` with 2 clients through the facade and 2 bypassing, while `AudioService` was set to probable at 8 vs 9. User decision 2026-12-10: kept confirmed.

Summary: 18 snippets audited: 10 holds, 6 reason-imprecise, 1 evidence-invalid, 1 verdict-wrong.
