# Reverse Engineering Log — BigBlueButton

## Current Status
*   **Facade search (2026-10-16): complete for all subsystems (M1–M8).** Result: 8 confirmed (`AudioProcessor`, `BbbWebApiGWApp`, `DocumentConversionServiceImp`, `ResponseBuilder`, `DataStore`, `RedisStorageService`, `LoggerFactory`, screenshare service), 8 probable, 3 hypothesis, ~70 rejected candidates. Each subagent result was verified in the main session by opening the declaration and at least one delegating method; 4 subagent verdicts were overridden (`GraphqlMiddleware` → rejected, `ConnectionManager` → rejected, `FreeswitchApplication` → probable, `AudioService` → probable).
*   This log was restructured on 2026-10-16 to the format required by `claude.md`. Findings from the pre-rework sessions (2026-09-17) are carried over into the per-pattern files in `findings/` as `hypothesis` until re-verified against the current evidence standard. Per-pattern findings and rejections were moved out of this log into `findings/<pattern>.md` on 2026-10-16.

### Milestones — Facade search
| # | Milestone (scope) | Size (src files / LOC) | Strategy | Status |
|---|---|---|---|---|
| M1 | `akka-bbb-apps` + `bbb-common-message` (Scala core, meeting state) | 490 / 40.6k + 61 / 5.7k | subagent A | [x] 1 confirmed, 2 probable (verified 2026-10-16) |
| M2 | `bbb-common-web` + `bigbluebutton-web` + `bbb-recording-imex` (Java/Groovy API) | 322 / 26.2k + 23 / 6.3k + 5 / 0.6k | subagent B | [x] 4 confirmed, 1 probable, 1 hypothesis (verified 2026-10-16) |
| M3 | `akka-bbb-fsesl` + `bbb-fsesl-client` (FreeSWITCH bridge, Java/Scala) | 65 / 4.9k + 32 / 3.9k | subagent C | [x] 2 probable, 1 hypothesis (verified 2026-10-16) |
| M4 | `bigbluebutton-html5` (React client) | 1002 / 154.5k | subagent D | [x] 2 confirmed, 1 probable, 1 hypothesis (verified 2026-10-16) |
| M5 | `bbb-graphql-middleware` (Go) + `bbb-graphql-actions` (TS) | 30 / 5.0k + 116 / 4.0k | subagent E | [x] 1 probable (verified 2026-10-16) |
| M6 | `bbb-export-annotations` + `bbb-shared-notes-server` + `bbb-learning-dashboard` (Node/React) | 36 / 4.1k + 27 / 2.1k + 23 / 4.8k | subagent F | [x] no facade (verified 2026-10-16) |
| M7 | `record-and-playback` (Ruby processing scripts; project-owned JS) | 59 rb + 91 js (mostly vendored) / 19.7k | subagent G | [x] 1 confirmed, 1 probable (verified 2026-10-16) |
| M8 | Ruled out (no analysis needed) — see reasons below | — | main session | [x] |

**Subagent instructions (Facade search, 2026-10-16).** All seven subagents (A–G, `general-purpose`, read-only) received the same base prompt plus a per-milestone SCOPE paragraph:

> Read `docs-llm/.claude/skills/detect-facade.md` and apply its definition, signals, reject rules, evidence and confidence levels strictly. Find candidates (entry-point-like names: *Service, *Manager, *Gateway, *Api, *Client, *Facade, *Sender, *Helper, `*App` objects, barrel modules; or high afferent coupling from outside the package with outgoing calls into one package). Verify each candidate atomically by reading code: (a) delegation — public methods mostly call subsystem classes, coordinating more than one; (b) cohesion — delegated-to classes in one package, with visibility; (c) no back-dependencies; (d) clients outside the subsystem with `path:line`, and bypassing clients; reject God Classes and spread-out dependencies. Label deliberate vs. framework-imposed. Classify the ~5–10 strongest candidates, including rejections. Return: Scope coverage; per-candidate Findings (declaration, kind, subsystem + visibility, method→delegation with `path:line`, own logic, back-deps, clients, verdict reason); Open threads.

Full verbatim prompts and reports: [prompts/2026-10-16_13-58-52/agents/](prompts/2026-10-16_13-58-52/agents/) (`*_dispatch-M<n>-<agentId>.md` sent, `*_report-<agentId>.md` received).

Per-milestone SCOPE hints: **A** — `OutMessageGateway*`, `ApiService`, `core/running`, `core/apps/*`, `core/db`, `core/bus`, `core/pubsub`, `core/graphql`, `endpoint`, `service`; distinguish Scala `object`/Pekko actors and self-type mixins from deliberate facades. **B** — `MeetingService`, `BbbWebApiGWApp`, `RecordingService`, `presentation/` conversion pipeline, `ParamsProcessorUtil`, `api/service`, `api/util`, Grails controllers/services and Spring wiring as the source of real clients. **C** — `FreeswitchApplication`, `ConnectionManager`, `ESLEventListener`, `actions/*`, `FreeswitchConferenceService`, Scala `VoiceConferenceService`/`RxJsonMsgHdlrActor`, `bbb-fsesl-client` `Client` and `transport/`; Netty pipelines already classified as framework CoR. **D** — `imports/ui/services/*`, `imports/api/*/client/bridge`, component `service` modules, `imports/ui/core`, `imports/utils`, plugins-engine; reject God Classes such as `AudioManager` if they hold logic. **E** — Go `internal/websrv`, `hasura`, `akka_apps`, `bbb_web`, `common`; actions `src/index.ts`, `src/imports/*`. **F** — export-annotations worker pipeline + `lib/`, shared-notes-server, learning-dashboard; "no facade" is an acceptable result with reasons. **G** — `core/lib` `BigBlueButton` module + generators, `core/scripts` workers (clients), format-specific process/publish scripts; ignore vendored JS.

**M8 — subsystems ruled out for class-level patterns:**
*   `bbb-graphql-server`: Hasura declarative metadata (104 `.yaml`) + 1 `.sql` schema; no classes/modules with behaviour.
*   `bigbluebutton-tests`, `bbb-graphql-client-test`: test harnesses (Playwright / load-test scripts), not part of the runtime architecture under study.
*   `docs`: Docusaurus documentation site.
*   `build`, `scripts`, `bigbluebutton-config`, `bbb-libreoffice`, `bbb-voice-conference`, `bbb-livekit`, `labs`: shell scripts, systemd/nginx/FreeSWITCH config, Dockerfiles, or empty placeholders; no class/module code.
*   Vendored third-party JS under `record-and-playback/**/lib`, `**/video-js`, `**/acornmediaplayer`: not project code.

## Patterns Summary
One line per pattern: status · findings · presented example · details.

*   **Facade** — repo-wide search complete (M1–M8, 2026-10-16) · 8 confirmed, 8 probable, 3 hypothesis; 48 rejection rows · presented: `BbbWebApiGWApp` (SonarGraph checklist prepared; awaiting user's run) · [findings/facade.md](findings/facade.md)
*   **Singleton** — single pre-rework finding, no repo-wide search yet · 1 confirmed (`DataStore`) · presented: not chosen yet · [findings/singleton.md](findings/singleton.md)
*   **Strategy** — single pre-rework finding, no repo-wide search yet · 1 hypothesis (`RedirectValidator`) · presented: not chosen yet · [findings/strategy.md](findings/strategy.md)
*   **Chain of Responsibility** — single pre-rework finding, no repo-wide search yet · 1 hypothesis (Netty ESL pipeline, framework-imposed) · presented: not chosen yet · [findings/chain-of-responsibility.md](findings/chain-of-responsibility.md)
*   **State container / aggregate (not GoF)** — single pre-rework finding · 1 hypothesis (`LiveMeeting`) · presented: not chosen yet · [findings/state-container.md](findings/state-container.md)
*   **State** — pre-rework search, no genuine occurrence found · 0 findings; 1 rejection (`VoiceConfActor`) · presented: none · [findings/state.md](findings/state.md)

## Architectural Findings
*   (Pre-rework) `LiveMeeting` is not an actor; it is a per-meeting in-memory state bag injected into handler traits through Scala self-types and mixed into `MeetingActor` ("lightweight cake pattern", 196 files). Not yet re-verified.
*   (Facade search) Inter-subsystem communication observed so far is message-based over Redis pub/sub channels, each side fronted by a gateway/facade: bbb-web → akka-apps via `BbbWebApiGWApp` (`bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:308`); akka-apps → akka-bbb-fsesl → FreeSWITCH via `FreeswitchApplication` (`akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:51-62`); graphql-middleware / graphql-actions → akka-apps via `to-akka-apps-redis-channel` (`bbb-graphql-middleware/internal/websrv/rediscli.go:187`, `bbb-graphql-actions/src/index.ts:60`). Synchronous HTTP hooks also exist (middleware → bbb-web auth, middleware → akka-apps session vars). Working hypothesis: pub/sub between subsystems; not yet concluded.
*   Layered vs. pub/sub conclusion: not yet assessed beyond the observation above.

## Diagram Index
*   [diagrams/design-patterns/facade-AudioProcessor.puml](diagrams/design-patterns/facade-AudioProcessor.puml) — class diagram of the `AudioProcessor` Facade: two format-script clients, the four audio-EDL subsystem modules and the numbered call sequence of `process`, plus the bypassing scripts.
*   [diagrams/design-patterns/facade-BbbWebApiGWApp.puml](diagrams/design-patterns/facade-BbbWebApiGWApp.puml) — `BbbWebApiGWApp` hiding the Pekko bus/actor + Redis pipeline from bbb-common-web clients.
*   [diagrams/design-patterns/facade-DocumentConversionServiceImp.puml](diagrams/design-patterns/facade-DocumentConversionServiceImp.puml) — document-conversion pipeline (ClamAV → filter → office→PDF → page processor → notifier) behind `DocumentConversionService`.
*   [diagrams/design-patterns/facade-ResponseBuilder.puml](diagrams/design-patterns/facade-ResponseBuilder.puml) — `ResponseBuilder` over FreeMarker, used by the Grails API/Recording controllers.
*   [diagrams/design-patterns/facade-DataStore.puml](diagrams/design-patterns/facade-DataStore.puml) — `DataStore` (Facade + Singleton) over Hibernate/JPA, used by bbb-recording-imex.
*   [diagrams/design-patterns/facade-RedisStorageService.puml](diagrams/design-patterns/facade-RedisStorageService.puml) — `RedisStorageService` over Lettuce, with clients in akka-bbb-apps and bbb-common-web.
*   [diagrams/design-patterns/facade-LoggerFactory.puml](diagrams/design-patterns/facade-LoggerFactory.puml) — HTML5 client `logger` over the module-private `BBBLogger`, stream classes and browser-bunyan.
*   [diagrams/design-patterns/facade-ScreenshareService.puml](diagrams/design-patterns/facade-ScreenshareService.puml) — HTML5 screenshare service over the Kurento/LiveKit bridges, including the back-dependency cycle.
*   The earlier Mermaid diagram of `LiveMeeting` was removed from this log per the "no diagram code in the log" rule; it is preserved in git history at commit `e3f22a79ac`.

## Technical Debt / God Objects
*   (Pre-rework) `LiveMeeting` — God Object candidate: aggregates ~19 heterogeneous state models and is consumed by 196 handler files. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/LiveMeeting.scala`.
*   (Pre-rework) `DataStore.getInstance()` lazy init without synchronization — race on first access may create two `SessionFactory` instances. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:41`.
*   **Cycles between a facade/service and its subsystem (found during Facade search):** `AudioManager` ↔ `components/audio/service.js` (`bigbluebutton-html5/imports/ui/services/audio-manager/index.js:29-32`); screenshare bridges ↔ `components/screenshare/service.js` (`bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:5`, `livekit.ts:4-7`); `shapes/Frame` ↔ `workers/process.js` (`bbb-export-annotations/shapes/Frame.js:4`); workers ↔ `WorkerStarter` (`bbb-export-annotations/workers/collector.js:8`, `workers/process.js:6`); hocuspocus ↔ redis sender (`bbb-shared-notes-server/src/redis/service/pushInitialContent.ts:3`, `src/hocuspocus/index.ts:7`).
*   **God Classes (by size and mixed responsibilities):** `ParamsProcessorUtil` 2052 lines (`bbb-common-web/src/main/java/org/bigbluebutton/api/ParamsProcessorUtil.java:51`); `MeetingService` 1720 lines (`bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:75`); `AudioManager` 1633 lines (`bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`); `BigBlueButton::Events` 1403 lines (`record-and-playback/core/lib/recordandplayback/generators/events.rb:30`); `MeetingActor` 1311 lines (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:73`); `VoiceApp` 1044 lines (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:22`).
*   **Duplicated orchestration bypassing an existing facade:** `record-and-playback/video/scripts/process/video.rb:174-239` and `screenshare/scripts/process/screenshare.rb:87-158` re-implement `AudioProcessor.process` / `process_*_videos`.
*   **Latent call errors (Groovy/Ruby dynamic dispatch, as reported by subagents B and G; not executed):** `bigbluebutton-web/grails-app/services/org/bigbluebutton/web/services/PresentationService.groovy:251` calls `processDocument` with 1 arg (interface takes 2, `bbb-common-web/src/main/java/org/bigbluebutton/presentation/DocumentConversionService.java:23`); `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/PresentationController.groovy:371` calls a non-existent `processDelegatedPresentation`; `record-and-playback/core/features/step_definitions/process_audio_step.rb:38` calls `AudioProcessor.process` with 1 arg.
*   **Dead code:** `bbb-common-message` `common2/redis/pubsub/*.java` (unreferenced); `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/commands/*` (unreferenced); `BroadcastConferenceCommand` branch never instantiated (`akka-bbb-fsesl/.../FreeswitchApplication.java:219-220`); `api2/meeting/MeetingsManagerActor` instantiation commented out (`bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:71-73`).

## Open Threads
*   (M6) Redis channel contract between Node services and akka-apps/bbb-web: export-annotations pops jobs at `bbb-export-annotations/master.js:30-34` and publishes `NewPresFileAvailableMsg` (`lib/utils/message-builder.js:57`); shared-notes-server publishes `BNSharedNotes*EvtMsg` (`bbb-shared-notes-server/src/redis/sender.ts:38-41`). Counterparts are in M1/M2.
*   (M6) HTTP calls into bbb-web: `bbb-shared-notes-server/src/redis/service/uploadPresentation.ts:14`, `bbb-export-annotations/workers/notifier.js:49`; export-annotations also pulls notes from shared-notes-server at `workers/collector.js:145`.
*   (M6) Self-loopback HTTP: `bbb-shared-notes-server/src/redis/handler.ts:212` calls its own `/api/documents/.../export/pdf` endpoint instead of the handler functions.
*   (M6) Learning dashboard reads `learning_dashboard_data.json` produced by akka-apps (`bbb-learning-dashboard/src/App.js:314-320`).
*   (M7) Facade bypass / duplicated orchestration: `record-and-playback/video/scripts/process/video.rb:174-239` and `screenshare/scripts/process/screenshare.rb:87-158` re-implement the `AudioProcessor`/`process_*_videos` sequences by hand.
*   (M7) Stale client: `record-and-playback/core/features/step_definitions/process_audio_step.rb:38` calls `AudioProcessor.process` with 1 arg (signature takes 2, `audio_processor.rb:36`).
*   (M7) RAP publishes `put_*` events on `bigbluebutton:from-rap` (`record-and-playback/core/lib/recordandplayback/events_archiver.rb:138`, `:153`); consumers in bbb-web/akka-apps (M1/M2).
*   (M7) Data coupling `Events` → `EDL::Video::PresentationVideoSource` (`generators/events.rb:585`, consumed at `edl/video.rb:266`) — relevant for EDL subsystem boundaries.
*   (M5) bbb-graphql-actions has two inbound paths: Hasura actions (`bbb-graphql-server/metadata/actions.yaml:11` + 108 more) and the Go middleware directly (`bbb-graphql-middleware/internal/gql_actions/client.go:174`).
*   (M5) Middleware ↔ akka-apps: `to-akka-apps-redis-channel` (`internal/websrv/rediscli.go:187`; actions `src/index.ts:60`), `from-akka-apps-redis-channel` (`rediscli.go:50`), session-vars HTTP hook (`internal/akka_apps/client.go:13`); bbb-web auth hook (`internal/bbb_web/client.go:9`).
*   (M2) **Missing facade:** the secure fetch sequence `RedirectFollowerService.followRedirectSecure` → `SecureUrlDownloader.downloadTo*` is repeated by 4 clients: `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:419,428`, `api/ParamsProcessorUtil.java:511-556`, `api/util/PluginUtils.java:101,321,333`, `presentation/PresentationUrlDownloadService.java:171,187`.
*   (M2) Inbound path akka-apps → bbb-web does not pass through `BbbWebApiGWApp`: `WebRedisSubscriberActor` → `OldMessageReceivedGW` → `ReceivedMessageHandler` → `MessageDistributor` → `MeetingService` (`bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:39-55`) — Observer/Mediator candidate.
*   (M2) `DataStore` (Hibernate) is only live in the `bbb-recording-imex` CLI; `RecordingServiceDbImpl` is not wired (`resources.xml:163` wires `RecordingServiceFileImpl`).
*   (M1) `common2/redis/pubsub/*.java` (bbb-common-message) has no references in the repo — dead code unless loaded reflectively.
*   (M1) `ApiService` `/userInfo` produces `X-Hasura-*` headers (`akka-bbb-apps/src/main/scala/org/bigbluebutton/service/UserInfoService.scala:245-271`) consumed by Hasura (bbb-graphql-server) — part of the auth chain with the middleware hooks (M5).
*   (M3) The real callers of `FreeswitchApplication` are akka-apps voice messages over Redis (`akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:51-62`; replies `VoiceConferenceService.scala:42`).
*   (M3) BBB-specific conference-event dispatch is hard-coded inside the generic ESL library (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:460-529`).
*   (M4) Plugin-facing facade may be `PluginApi` in the external `bigbluebutton-html-plugin-sdk` package (`bigbluebutton-html5/imports/ui/components/plugins-engine/manager.tsx:135`) — outside this repo.

## Next Steps (Backlog)
1.  ~~Complete Facade milestones M1–M7.~~ Done 2026-10-16. ~~Choose the Facade example for the presentation and prepare its SonarGraph checklist for the user~~ done 2026-10-16 (`BbbWebApiGWApp`, checklist in [findings/facade.md](findings/facade.md#presented-example)). **User:** run the SonarGraph check against that checklist and share the results (screenshots or numbers) so convergence/divergence can be recorded. Remaining: diagrams for the `probable` facades (`FreeswitchApplication` is the most architecturally relevant: Redis → akka-bbb-fsesl → FreeSWITCH).
2.  Re-verify the carried-over findings (~~Singleton `DataStore`~~ re-verified 2026-10-16; Strategy `RedirectValidator`, CoR Netty pipeline, `LiveMeeting`) with `path:line` evidence and set their confidence.
3.  Prepare the system-level SonarGraph checklist for the user; record the metrics the user provides under Architectural Findings.
4.  Convert the old `LiveMeeting` Mermaid diagram (commit `e3f22a79ac`) to `diagrams/architecture/view-livemeeting.puml`.
5.  Analyze `RunningMeeting.scala` and `MeetingActor.scala` (meeting lifecycle and message routing).
