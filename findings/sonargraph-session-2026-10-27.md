# SonarGraph session plan — 2026-10-27 (completed)

**Status: completed 2026-10-27.** This file is the session plan. Sections 1–4 are kept unchanged as the record of what was predicted before the run (only the three blanks now known are filled in, marked "Result"). Section 5 summarises the outcome per subject; the per-item results are in each subject's manifest and in the findings files.

Screenshots of this session are stored in [../sonargraph/2026-10-27/](../sonargraph/2026-10-27/session.md), named as in [../sonargraph/README.md](../sonargraph/README.md). These names replace the `sg-NN-*.png` names planned below.

One checklist for the user's manual SonarGraph run, in the order to do it. It is consolidated from the SonarGraph checklists in the findings files as they stood on 2026-10-26. Item IDs (B1, C2, D3, …) match those files, which hold the `path:line` evidence for every item. After the session, each outcome goes into its source file (pattern files: section **E. Results**; [architecture.md](architecture.md#sonargraph-outcome-users-graph-view-screenshot-2026-10-26)) and into the log's Patterns Summary / Architectural Findings.

Legend: **Present** = the dependency must exist. **Absent** = it must not exist. **Ignore** = a known exception that will show up; it is not a divergence.

## 1. Setup

- [ ] **S1 Core-JVM module loads.** Expected source roots (13): `bigbluebutton-web/grails-app/{controllers,services,init}`, `bigbluebutton-web/src/main/groovy`, `bbb-recording-imex/src/main/java`, `bbb-common-web/src/main/{java,scala}`, `akka-bbb-apps/src/main/scala`, `akka-bbb-fsesl/src/main/{java,scala}`, `bbb-common-message/src/main/{java,scala}`, `bbb-fsesl-client/src/main/java`. Note whether `bbb-common-message/target/scala-2.13/classes` is still loaded (on 2026-10-26 it added a 6th level). Screenshot `sg-01-setup-roots.png`.
- [ ] **S2 Ruby parsed?** Ruby is not on Sonargraph's supported-language list, so 2.2 (`BaseWorker`) is expected to be not checkable. Confirm by looking for any element for `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb`. Screenshot `sg-02-setup-ruby.png`. If there is none, skip 2.2 and write "not checkable: Ruby not supported" in the results.
- [ ] Use main sources only (exclude `src/test`). Test edges are listed under Ignore where they matter.
- Note: Scala is analysed from compiled classes, so Scala `object`s may appear with a trailing `$` (e.g. `MsgBuilder$`). Treat `X` and `X$` as the same element when matching the items below.

## 2. Presented examples

| # | Pattern | Example | Module(s) | Check? |
|---|---|---|---|---|
| 2.1 | Facade | `BbbWebApiGWApp` | bbb-common-web, bbb-common-message | yes |
| 2.2 | Chain of Responsibility | `BaseWorker` | record-and-playback (Ruby) | **expected not checkable** (Ruby unsupported); only if S2 = yes |
| 2.3 | Adapter | `OutMessageGatewayImp` | akka-bbb-apps | yes |
| 2.4 | Singleton | `DataStore` | bbb-common-web, bbb-recording-imex | yes |
| 2.5 | Factory Method | `ValidationService` | bbb-common-web, bigbluebutton-web | yes |
| 2.6 | Strategy | `RecordingService` | bbb-common-web | yes |
| 2.7 | Observer | `ObservableStorage` | bigbluebutton-html5 (TypeScript) | **not checkable in the Core-JVM module** (TypeScript): skip |
| 2.8 | Composite | none | — | **skip**: no presented example |

### 2.1 Facade — `BbbWebApiGWApp` ([facade.md](facade.md#presented-example))
Locate: `org.bigbluebutton.api2.BbbWebApiGWApp`, `api2.IBbbWebApiGWApp`. Subsystem: package `api2.bus`, `api2.endpoint.redis.WebRedisSubscriberActor`, `api2.meeting.OldMeetingMsgHdlrActor`, `api2.MsgBuilder`, `common2.redis` (`RedisPublisher`, `MessageSender` (Scala; not `common2.redis.pubsub.MessageSender`), `RedisStorageService`), `common2.bus.*`. Clients: `api.MeetingService`, `web.services.KeepAliveService`, `presentation.DocumentConversionServiceImp`, `presentation.SupportedDocumentFilter`, `presentation.OfficeToPdfConversionSuccessFilter`, `presentation.imp.SlidesGenerationProgressNotifier`, `api2.util.RecMetaXmlHelper`.

- [ ] Present B1: 6 clients → `IBbbWebApiGWApp` (the interface, not the class)
- [ ] Present B2: `RecMetaXmlHelper` → `BbbWebApiGWApp`
- [ ] Present B3: `BbbWebApiGWApp` → `IBbbWebApiGWApp` (implements)
- [ ] Present B4: `BbbWebApiGWApp` → package `api2.bus`
- [ ] Present B5: `BbbWebApiGWApp` → `WebRedisSubscriberActor`, `OldMeetingMsgHdlrActor`
- [ ] Present B6: `BbbWebApiGWApp` → `MsgBuilder`
- [ ] Present B7: `BbbWebApiGWApp` → `common2.redis` (`MessageSender`, `RedisPublisher`, `RedisStorageService`) and `common2.bus`
- [ ] Present B8: high efferent coupling into `api2.bus`/`common2`; afferent coupling only from the B1–B2 clients
- [ ] Absent C1: `api2.bus`, `api2.endpoint`, `api2.meeting`, `MsgBuilder`, any bbb-common-message class → `BbbWebApiGWApp` / `IBbbWebApiGWApp`
- [ ] Absent C2: clients outside `api2` → `api2.bus.*`, `MsgBuilder`, `RedisPublisher`, `MessageSenderActor`
- Ignore: D1 `MeetingService` → `RedisStorageService`; D2 `MeetingsManagerActor` / `ToAkkaAppsSendersTrait` → `MsgToAkkaAppsEventBus` (dead code); D3 package cycles `api` ↔ `api2`, `presentation` ↔ `api2` (shared DTO types); D4 → `api.service.ServiceUtils`; D5 no edge from Spring XML.

Screenshots: `sg-10-facade-deps.png` (incoming and outgoing of `BbbWebApiGWApp`), `sg-11-facade-iface-incoming.png` (incoming of `IBbbWebApiGWApp`).

### 2.2 Chain of Responsibility — `BaseWorker` ([chain-of-responsibility.md](chain-of-responsibility.md#presented-example)) — expected not checkable (Ruby unsupported); only if S2 = yes
Locate (all under `record-and-playback/core/`): `BigBlueButton::Resque::BaseWorker`; handlers `ArchiveWorker`, `SanityWorker`, `CaptionsWorker`, `ProcessWorker`, `PublishWorker`; independent `EventsWorker`; loader `workers.rb`; clients `scripts/rap-starter.rb`, `scripts/rap-enqueue.rb`; Resque gem.

- [ ] Present B1: each of the 5 handlers → `BaseWorker` (inheritance)
- [ ] Present B2: `rap-starter.rb` → `ArchiveWorker`
- [ ] Present B3: `BaseWorker` → Resque
- [ ] Present B4: `BaseWorker` → `BigBlueButton.read_props`
- [ ] Present B5: `ArchiveWorker` → `WorkerNoRecordHalt`
- [ ] Absent C1: handler → another handler
- [ ] Absent C2: `BaseWorker` → any concrete handler
- [ ] Absent C3: `rap-starter.rb` → `SanityWorker`, `CaptionsWorker`, `ProcessWorker`, `PublishWorker`
- Ignore: D1 `rap-starter.rb` → `EventsWorker`; D2 no handler → successor edges (YAML); D3 no `rap-enqueue.rb` → worker edge; D4 `workers.rb` → every worker; D5 `EventsWorker` → `BaseWorker`.

Screenshot: `sg-20-cor-deps.png`.

### 2.3 Adapter — `OutMessageGatewayImp` ([adapter.md](adapter.md#presented-example))
Locate (akka-bbb-apps, `org.bigbluebutton`): Target `core.OutMessageGateway`; Adapter `core.OutMessageGatewayImp` (and its companion object); Adaptee `core.bus.OutEventBus2` and `BbbOutMessage`; Pekko `EventBus`, `LookupClassification`. Clients: `core.running.OutMsgRouter`, `core.BigBlueButtonActor`, `endpoint.redis.GraphqlConnectionsActor`, `endpoint.redis.LearningDashboardActor`. Forwarder `core.running.RunningMeeting`; root `Boot`. Caution: `Boot` and `SystemConfiguration` exist with the same FQN in akka-bbb-fsesl; use the akka-bbb-apps copy.

- [ ] Present B1: 4 clients → `OutMessageGateway` (the Target, not the adapter)
- [ ] Present B2: `OutMessageGatewayImp` → `OutMessageGateway` (implements)
- [ ] Present B3: `OutMessageGatewayImp` → `OutEventBus2`
- [ ] Present B4: `OutMessageGatewayImp` → `BbbOutMessage`
- [ ] Present B5: `OutMessageGatewayImp` → `SystemConfiguration`
- [ ] Present B6: `OutEventBus2` → Pekko `EventBus`, `LookupClassification`
- [ ] Present B7: `Boot` → `OutEventBus2`, `Boot` → `OutMessageGatewayImp`
- [ ] Absent C1: any B1 client → `OutMessageGatewayImp`
- [ ] Absent C2: any B1 client → `OutEventBus2`
- [ ] Absent C3: `OutEventBus2` → `OutMessageGateway` / `OutMessageGatewayImp`
- [ ] Absent C4: `OutMessageGateway` → `core.bus`
- Ignore: D1 `Boot` → `OutEventBus2` (subscribe calls); D2 `BigBlueButtonActor` → package `core.bus` (wildcard import); D3 low afferent coupling of `OutMessageGateway` (5 classes) despite ~300 `outGW.send` calls; D4 `RunningMeeting` → `OutMessageGateway`; D5 test edges.

Screenshot: `sg-30-adapter-deps.png` (incoming and outgoing of `OutMessageGateway`, `OutMessageGatewayImp`, `OutEventBus2`).

### 2.4 Singleton — `DataStore` ([singleton.md](singleton.md#presented-example))
Locate: `org.bigbluebutton.api.util.DataStore` (bbb-common-web); Hibernate `SessionFactory`, `Configuration`. Clients: `org.bigbluebutton.RecordingImportHandler`, `org.bigbluebutton.RecordingExportHandler` (bbb-recording-imex); `api.service.impl.RecordingServiceDbImpl` (dormant).

- [ ] Present B1: `RecordingImportHandler`, `RecordingExportHandler` (and `RecordingServiceDbImpl`) → `DataStore`
- [ ] Present B2: `DataStore` → `DataStore` (self-dependency)
- [ ] Present B3: `DataStore` → Hibernate `SessionFactory`, `Configuration`
- [ ] Present B4: module bbb-recording-imex → module bbb-common-web
- [ ] Absent C1: any other type → `DataStore` constructor
- [ ] Absent C2: `DataStore` → any client
- C3 (no Spring bean for `DataStore`) is in XML: not checkable in SonarGraph, skip.
- Ignore: D1 `RecordingServiceDbImpl` → `DataStore`; D2 `RecordingStoreTest` → `DataStore` (test); D3 self-dependencies of `RecordingImportHandler` and `RecordingExportHandler`.

Screenshot: `sg-40-singleton-deps.png` (incoming and outgoing of `DataStore`).

### 2.5 Factory Method — `ValidationService` ([factory-method.md](factory-method.md#presented-example))
Locate: Creator `org.bigbluebutton.api.service.ValidationService` (method `initializeRequest`); Product `api.model.request.Request`; abstract products `RequestWithChecksum`, `RequestWithSession`; 14 concrete products in `api.model.request` (`CreateMeeting`, `JoinMeeting`, `MeetingRunning`, `EndMeeting`, `MeetingInfo`, `SimpleRequest`, `InsertDocument`, `SendChatMessage`, `GuestWait`, `Stuns`, `SignOut`, `LearningDashboard`, `GetJoinUrl`, `Feedback`). Clients: `web.controllers.ApiController` (Groovy, `grails-app/controllers`), `api.model.validator.ContentTypeValidator`.

- [ ] Present B1: `ApiController` → `ValidationService`
- [ ] Present B2: `ValidationService` → `Request`
- [ ] Present B3: `ValidationService` → each of the 14 concrete products
- [ ] Present B4: concrete products → `RequestWithChecksum` / `RequestWithSession` → `Request` (inheritance)
- [ ] Present B5: `ContentTypeValidator` → `Request`
- [ ] Absent C1: `ApiController` and any type outside `api.model.request` (except `ValidationService`, `ContentTypeValidator`) → any type in `api.model.request`
- [ ] Absent C2: any type other than `ValidationService` → the 14 concrete products' constructors
- [ ] Absent C3: `Request` / products → `ValidationService`
- Ignore: D1 homonyms `CreateMeeting`, `EndMeeting`, `LearningDashboard`, `MeetingInfo` in `api.messaging.messages` / `api.domain` (check the FQN); D2 `ValidationService` → `GetChecksum`, `Checksum`; D3 `ServiceUtils` → `ValidationService`; D4 Spring XML; D5 wildcard import of `api.model.request.*`.

Screenshot: `sg-50-factory-deps.png` (incoming and outgoing of package `api.model.request`).

### 2.6 Strategy — `RecordingService` ([strategy.md](strategy.md#presented-example))
Locate: Context `org.bigbluebutton.api.MeetingService`; Strategy `api.RecordingService`; concrete strategies `api.service.impl.RecordingServiceFileImpl` (wired), `api.service.impl.RecordingServiceDbImpl`. The chooser is Spring `resources.xml`, which is not a type.

- [ ] Present B1: `MeetingService` → `RecordingService`
- [ ] Present B2: `RecordingServiceFileImpl` → `RecordingService` (implements)
- [ ] Present B3: `RecordingServiceDbImpl` → `RecordingService` (implements)
- [ ] Absent C1: `MeetingService` → `RecordingServiceFileImpl` / `RecordingServiceDbImpl`
- [ ] Absent C2: any code type → `RecordingServiceFileImpl` / `RecordingServiceDbImpl`
- [ ] Absent C3: any type other than `MeetingService` and the two implementations → `RecordingService`
- [ ] Absent C4: `RecordingService` / implementations → `MeetingService`
- Ignore: D1 no edge from configuration; D2 `RecordingServiceDbImpl` → `DataStore`; D3 `RecordingServiceDbImpl` has no incoming dependency; D4 package cycle `api` ↔ `api.service.impl` (redirect validators).

Screenshot: `sg-60-strategy-deps.png` (incoming and outgoing of `RecordingService`).

## 3. Architecture ([architecture.md](architecture.md#sonargraph-checklist-for-the-users-manual-run))

- [ ] **A1** Expand the level-3 "Cycle of 2" (cycle B) and write down its two members. Inferred so far: `akka-bbb-apps/src/main/scala` plus one unknown element. Screenshot `sg-70-arch-cycleB.png`.
  - **Result (2026-10-27):** members `akka-bbb-apps/src/main/scala` and `akka-bbb-apps/target/scala-2.13/classes` ([architecture/03-cycle-akka-bbb-apps.png](../sonargraph/2026-10-27/architecture/manifest.md)).
- [ ] **A2** Expand the level-4 "Cycle of 2" (cycle A). Expected: `bbb-common-web/src/main/java` + `bbb-common-web/src/main/scala` (C2a; members not seen yet). Screenshot `sg-71-arch-cycleA.png`.
- [ ] **A3 (C3b)** In the outgoing dependency list of `akka-bbb-fsesl/src/main/scala`, check whether `bbb-fsesl-client/src/main/java` appears (expected: yes, 1 reference). Screenshot `sg-72-arch-fsesl-scala-out.png`.
- [ ] **C1** Level split. Expected from the code: 5 levels (L5 controllers; L4 services, groovy, recording-imex; L3 both cycles; L2 common-message/scala, fsesl/java; L1 common-message/java, fsesl-client, init). On 2026-10-26 SonarGraph showed 6 because of the `target/` root (see S1). Screenshot `sg-73-arch-graph-view.png`.
- [ ] **C2** Cycles: C2a common-web java ↔ scala; C2b akka-apps/scala ↔ akka-fsesl/scala (2026-10-26: divergent, resolved one way only).
- [ ] **C3** C3a controllers → `bbb-common-web/src/main/java` present; C3b see A3; C3c bbb-common-web → `bbb-common-message/src/main/java` present (2 refs); C3d bigbluebutton-web → bbb-common-message absent; C3e no upward dependency; C3f bbb-common-web → bigbluebutton-web absent.

## 4. Metrics

- [ ] **I, A, D** (instability, abstractness, distance from the main sequence) for:
  - modules: bbb-common-message, bbb-fsesl-client, bbb-common-web, akka-bbb-apps, akka-bbb-fsesl, bigbluebutton-web, bbb-recording-imex;
  - packages of the presented examples: `org.bigbluebutton.api2`, `org.bigbluebutton.api2.bus`, `org.bigbluebutton.api`, `org.bigbluebutton.api.model.request`, `org.bigbluebutton.api.service.impl`, `org.bigbluebutton.api.util`, `org.bigbluebutton.core`, `org.bigbluebutton.core.bus`, `org.bigbluebutton.common2.redis`.

  Screenshots `sg-80-metrics-modules.png`, `sg-81-metrics-packages.png`.
- [ ] **ML** (system, Core-JVM). Screenshot `sg-82-metrics-ml.png`.
  - **Result (2026-10-27):** Maintainability level 56.26 ([metrics/02-dashboard-structure.png](../sonargraph/2026-10-27/metrics/manifest.md)).
- [ ] **LCOO** for class `____________` (not chosen yet; must be a Java class, not Scala or Groovy). By hand: ______; SonarGraph: ______. Screenshot `sg-83-metrics-lcoo.png`.
  - **Result (2026-10-27):** class `SessionService` (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/SessionService.java:6`). By hand (user): LCOO = 0, percentage 5/10 = 0.50 ([metrics/09-metrics-lcoo-SessionService-1/2.png](../sonargraph/2026-10-27/metrics/manifest.md)). SonarGraph: no LCOO metric; LCOM4 = 1 ([metrics/07-metrics-lcom4-SessionService-sonargraph.png](../sonargraph/2026-10-27/metrics/manifest.md)).

## 5. Results

Counts are per checklist item. An item of which only one part could be checked is counted as "partially checked". "Expected exception" = an Ignore item that showed up as predicted. Per-item outcomes: the linked manifest; verdicts: the findings file.

| Subject | Manifest | Convergent | Partially checked | Divergent | Expected exception | Not checked | Notes |
|---|---|---|---|---|---|---|---|
| Setup (S1, S2) | [setup](../sonargraph/2026-10-27/setup/manifest.md) | 0 | 0 | 0 | 0 | 2 | User's statement only: 13 expected + 3 extra roots loaded; Ruby not parsed. |
| Facade `BbbWebApiGWApp` | [facade-BbbWebApiGWApp](../sonargraph/2026-10-27/patterns/facade-BbbWebApiGWApp/manifest.md) | 8 | 1 | 0 | 1 | 5 | C1 partially checked (interface side only). Confidence unchanged ([facade.md](facade.md)). |
| Chain of Responsibility `BaseWorker` | — | 0 | 0 | 0 | 0 | 13 | Not checkable: Ruby not parsed. |
| Adapter `OutMessageGatewayImp` | [adapter-OutMessageGatewayImp](../sonargraph/2026-10-27/patterns/adapter-OutMessageGatewayImp/manifest.md) | 8 | 1 | 0 | 2 | 5 | All clients point to the Target, none to the adapter. B7 partially checked (`Boot` → adapter only; `Boot` → `OutEventBus2` not shown). Confidence unchanged ([adapter.md](adapter.md)). |
| Singleton `DataStore` | [singleton-DataStore](../sonargraph/2026-10-27/patterns/singleton-DataStore/manifest.md) | 4 | 0 | 0 | 1 | 5 | "New" filter: only `DataStore` creates itself; 3 clients. Confidence unchanged ([singleton.md](singleton.md)). |
| Factory Method `ValidationService` | [factory-method-ValidationService](../sonargraph/2026-10-27/patterns/factory-method-ValidationService/manifest.md) | 3 | 0 | 0 (+2 unlisted) | 2 | 8 | "New" filter: the 14 products + `GetChecksum`. 2 incoming edges not in the checklist (`GetChecksumValidator`, `BbbWebApiGWApp`): re-checked in source, both reach the Creator via `ServiceUtils`, not the factory method. Confidence unchanged ([factory-method.md](factory-method.md)). |
| Strategy `RecordingService` | [strategy-RecordingService](../sonargraph/2026-10-27/patterns/strategy-RecordingService/manifest.md) | 4 | 1 | 0 | 1 | 5 | Context + 2 implementations (edge kind not shown; implements confirmed in code). C4 partially checked (interface side only). Runtime wiring not visible (D1). Confidence unchanged ([strategy.md](strategy.md)). |
| Observer `ObservableStorage` | — | — | — | — | — | — | Not checkable in the Core-JVM module (TypeScript). |
| Composite | — | — | — | — | — | — | No presented example. |
| Architecture (A1–A3, C1–C3) | [architecture](../sonargraph/2026-10-27/architecture/manifest.md) | 6 | 0 | 2 | 0 | 1 | Convergent: A2/C2a, C3a, C3c, C3d, C3e, C3f. Divergent: C1 level count (6, not 5, because of the `target/` roots), C2b (one way only). Not checked: A3/C3b. A1 recorded without an expected value (cycle B = akka-bbb-apps `src/main/scala` + `target/scala-2.13/classes`). See [architecture.md](architecture.md#sonargraph-outcome-session-2026-10-27). |
| Metrics (I/A/D, ML, LCOO) | [metrics](../sonargraph/2026-10-27/metrics/manifest.md) | 0 | 0 | 0 | 0 | 1 | No expected values were set, so package I/A/D, ML and LCOO are recorded, not compared. Not checked: module I/A/D. Package I/A/D: median \|D\| 0.475 ([metrics.md](metrics.md)). ML 56.26. LCOO `SessionService`: by hand 0 (0.50); SonarGraph LCOM4 = 1 (no LCOO metric). |
