# Architecture Style — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Skill: [`.claude/skills/analyze-architecture-style/SKILL.md`](../.claude/skills/analyze-architecture-style/SKILL.md).

Analyzed 2026-10-26 in the main session (no subagents). Both scopes. Diagrams: [view-system-pubsub.puml](../diagrams/architecture/view-system-pubsub.puml) (system level), [view-module-layers.puml](../diagrams/architecture/view-module-layers.puml) (module level).

Package-level I / A / D (SonarGraph, 2026-10-27) and its interpretation: [metrics.md](metrics.md).

## Summary

| Scope | Question | Verdict | Confidence |
|---|---|---|---|
| System | How do the subsystems communicate? | **Partly Publish-Subscribe.** The server processes (bbb-web, akka-apps, akka-fsesl, graphql-middleware, graphql-actions, shared-notes-server, export-annotations, record-and-playback) exchange messages over 13 named Redis pub/sub channels. akka-apps is on one end of 9 of them. The other 4 each have a single in-repo end: `bigbluebutton:from-rap` (record-and-playback publishes), `from-bbb-web` (bbb-web publishes), `to-third-party` (graphql-actions publishes) and `from-etherpad` (shared-notes-server subscribes; the publisher is outside the repo). See Coverage per channel below. The HTML5 client never touches the broker: it reads through a shared PostgreSQL database that akka-apps writes and Hasura serves over GraphQL. Synchronous HTTP hooks, a Redis job queue, Redis keys used as a shared store and ESL TCP to FreeSWITCH bypass the broker too. | confirmed |
| Module | Do the dependencies of the Core-JVM source roots form layers? | **Mostly layered.** At module granularity the code dependencies form 3 levels with no cycle and no upward dependency. At source-directory granularity (how SonarGraph lists source roots) there are exactly two 2-cycles: one is real (bbb-common-web Java ↔ Scala), one exists only because two separate builds declare the same 9 FQNs (akka-bbb-apps ↔ akka-bbb-fsesl). Counted per source directory, there are also 3 skip calls and 12 inheritances from a lower layer in 6 element pairs (`--split --inherit`, V6). SonarGraph's Graph View (user's screenshot, 2026-10-26) shows 6 levels and two "Cycle of 2". The first cycle matches bbb-common-web; the second does not contain akka-bbb-fsesl, see the SonarGraph outcome. | confirmed |

## System level

### Verdict
The **server-side** inter-process communication follows **Publish-Subscribe**:
- Broker: a single Redis server. JVM processes use the Lettuce client through `RedisPublisher.publish` → `async.publish` (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisPublisher.scala:25-27`) and `RedisSubscriberProvider.subscribe` → `async.subscribe` per configured channel (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:51-54`). Go uses go-redis (`bbb-graphql-middleware/internal/websrv/rediscli.go:50`), Node uses node-redis (`bbb-graphql-actions/src/index.ts:60`, `bbb-shared-notes-server/src/redis/publisher.ts:38`), Ruby uses redis-rb (`record-and-playback/core/lib/recordandplayback/events_archiver.rb:153`).
- Topics are named channels configured per process (e.g. `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:86-99`). Publishers address only a channel name and a JSON envelope; no publisher holds a reference to a subscriber (each side is a separate OS process and build).
- Subscription management: subscribers register at start-up (table below). In-repo code never unsubscribes from a Redis channel; the `unsubscribed` callbacks only log (`bbb-common-web/src/main/scala/org/bigbluebutton/api2/endpoint/redis/WebRedisSubscriberActor.scala:73`).
- Topology: **hub-and-spoke**, with akka-apps as the hub.
  - akka-apps subscribes to `to-akka-apps`, `from-voice-conf` and `from-sfu` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-104`).
  - It publishes on `from-akka-apps`, `from-akka-apps-frontend`, `from-akka-apps-chat`, `from-akka-apps-pres`, `to-voice-conf` and `to-sfu` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:78`, `:76`, `:86`, `:92`, `:28`, `:58`).
  - It does not publish on `to-akka-apps`, `to-third-party` or `from-bbb-web`, and it does not use `from-etherpad`.
  - No two in-repo processes share a channel without akka-apps: each of the 4 channels without akka-apps has only one in-repo end.

**Coverage per channel** (which in-repo process is on each end; "—" = no end in this repo):

| Channel | akka-apps | Other in-repo publishers | Other in-repo subscribers |
|---|---|---|---|
| `to-akka-apps-redis-channel` | subscribes | bbb-web, graphql-middleware, graphql-actions, shared-notes-server, export-annotations | — |
| `from-akka-apps-redis-channel` | publishes | — | bbb-web, graphql-middleware, shared-notes-server |
| `to-voice-conf-redis-channel` | publishes | — | akka-fsesl |
| `from-voice-conf-redis-channel` | subscribes | akka-fsesl | — |
| `to-sfu-redis-channel` | publishes | — | — |
| `from-sfu-redis-channel` | subscribes | — | — |
| `from-akka-apps-frontend-redis-channel` | publishes | — | — |
| `from-akka-apps-chat-redis-channel` | publishes | — | — |
| `from-akka-apps-pres-redis-channel` | publishes | — | — |
| `bigbluebutton:from-rap` | not involved | record-and-playback | — |
| `from-bbb-web-redis-channel` | not involved (declares the name only) | bbb-web | — |
| `to-third-party-redis-channel` | not involved | graphql-actions | — |
| `from-etherpad-redis-channel` | not involved | — | shared-notes-server |

Evidence per cell is in the Channels table below.

It is **not** Publish-Subscribe end to end:
- The HTML5 client's read path is a **shared repository**. akka-apps writes the PostgreSQL database `bbb_graphql` directly, and Hasura serves the same database to the client over GraphQL subscriptions (bypass P1).
- Several synchronous HTTP calls and one TCP protocol connect processes directly (P2–P8).
- Redis is also used as a point-to-point job queue (P5) and as a shared key store (P6). Neither use is pub/sub.

### Channels

| Channel/topic | Broker | Publishers | Subscribers | Evidence |
|---|---|---|---|---|
| `to-akka-apps-redis-channel` | Redis (pub/sub) | bbb-web (bbb-common-web); graphql-middleware; graphql-actions; shared-notes-server; export-annotations | akka-apps | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:86`, `bbb-common-web/src/main/scala/org/bigbluebutton/api2/SystemConfiguration.scala:10`, `bbb-shared-notes-server/config/default.yml:31`, `bbb-export-annotations/config/settings.json:31`; publish: bbb-web `bbb-common-web/src/main/scala/org/bigbluebutton/api2/bus/MsgToAkkaAppsToJsonActor.scala:23` → `bbb-common-web/src/main/scala/org/bigbluebutton/api2/bus/MessageSenderActor.scala:27`; middleware `bbb-graphql-middleware/internal/websrv/rediscli.go:187`; actions `bbb-graphql-actions/src/index.ts:60`; shared-notes `bbb-shared-notes-server/src/redis/publisher.ts:38`; export-annotations `bbb-export-annotations/workers/notifier.js:42`; subscribe: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-103` → `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/AkkaAppsRedisSubscriberActor.scala:46` |
| `from-akka-apps-redis-channel` | Redis (pub/sub) | akka-apps | bbb-web; graphql-middleware; shared-notes-server | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:87`, `bbb-common-web/src/main/scala/org/bigbluebutton/api2/SystemConfiguration.scala:11`, `bbb-shared-notes-server/config/default.yml:33`; publish: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:78`; subscribe: bbb-web `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:89` → `bbb-common-web/src/main/scala/org/bigbluebutton/api2/endpoint/redis/WebRedisSubscriberActor.scala:78`; middleware `bbb-graphql-middleware/internal/websrv/rediscli.go:50`; shared-notes `bbb-shared-notes-server/src/redis/subscriber.ts:56` |
| `to-voice-conf-redis-channel` | Redis (pub/sub) | akka-apps | akka-fsesl | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:89`, `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:22`; publish: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:28`; subscribe: `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:53` → `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/endpoint/redis/FSESLRedisSubscriberActor.scala:60` |
| `from-voice-conf-redis-channel` | Redis (pub/sub) | akka-fsesl | akka-apps | config: `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:23`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:90`; publish: `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:42`; subscribe: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:103` |
| `to-sfu-redis-channel` | Redis (pub/sub) | akka-apps | none in this repo (bbb-webrtc-sfu is an external package, `bbb-webrtc-sfu.placeholder.sh`) | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:92`; publish: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:58` |
| `from-sfu-redis-channel` | Redis (pub/sub) | none in this repo (by its name, bbb-webrtc-sfu; not verified) | akka-apps | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:93`; subscribe: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:103` |
| `from-akka-apps-frontend-redis-channel` | Redis (pub/sub) | akka-apps | none in this repo | publish (literal channel name): `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:76` |
| `from-akka-apps-chat-redis-channel` | Redis (pub/sub) | akka-apps | none in this repo | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:96`; publish: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:86` |
| `from-akka-apps-pres-redis-channel` | Redis (pub/sub) | akka-apps | none in this repo | config: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:97`; publish: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:92` |
| `from-bbb-web-redis-channel` | Redis (pub/sub) | bbb-web | none in this repo (akka-apps declares the name but does not subscribe to it) | config: `bbb-common-web/src/main/scala/org/bigbluebutton/api2/SystemConfiguration.scala:13`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:99`; publish: `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:371`; not in the subscribe list `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-104` |
| `to-third-party-redis-channel` | Redis (pub/sub) | graphql-actions | none in this repo | publish: `bbb-graphql-actions/src/index.ts:58` |
| `from-etherpad-redis-channel` | Redis (pub/sub) | none in this repo (Etherpad is external, `bbb-etherpad.placeholder.sh`) | shared-notes-server | config: `bbb-shared-notes-server/config/default.yml:34`; subscribe: `bbb-shared-notes-server/src/redis/subscriber.ts:56` |
| `bigbluebutton:from-rap` | Redis (pub/sub) | record-and-playback | none in this repo (bbb-webhooks is external, `bbb-webhooks.placeholder.sh`) | config: `record-and-playback/core/lib/recordandplayback/events_archiver.rb:138`; publish: `record-and-playback/core/lib/recordandplayback/events_archiver.rb:153` |

Unused channel names: `to-html5-redis-channel` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:35`) and `from-akka-apps-wb-redis-channel` (`:95`) are declared but never used (grep over `akka-bbb-apps/src/main/scala`, 2026-10-26).

Publisher/subscriber pairs that also appear as one dependency in the code: none. The only shared code is the message vocabulary in bbb-common-message (e.g. `CheckAlivePongSysMsg`, used by `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/message/senders/MsgBuilder.scala:278`), which is a contract and not a reference to the other process.

Inside akka-apps and bbb-web, Pekko event buses (`OutEventBus2`, `IncomingJsonMessageBus`, `MsgToAkkaAppsEventBus`) form an in-process pub/sub layer (`akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:80`, `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:84`). This is framework-provided (Pekko `EventBus`) and outside the system-level question.

### Pub/sub violations

| Type | Where | Evidence |
|---|---|---|
| Channel used as request/reply (heartbeat) | bbb-web sends `CheckAlivePingSysMsg` on `to-akka-apps`; akka-apps answers with `CheckAlivePongSysMsg` on `from-akka-apps`; bbb-web marks akka-apps unavailable when no pong arrives within 30 s. The sender does not block: it is an asynchronous liveness check built on two channels, so a weak case of the violation. | `bbb-common-web/src/main/java/org/bigbluebutton/web/services/KeepAliveService.java:126-127`, `:130`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:363-365`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:222-223` |
| Same heartbeat pattern on the voice channels | akka-fsesl logs an error when no pong is received within 30 s | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/endpoint/redis/FSESLRedisSubscriberActor.scala:48-54` |
| Publisher and subscriber referencing each other directly | none found | see the paragraph under Channels |
| Component publishing and subscribing on the same topic | none found: every in-repo process subscribes only to `to-*`/`from-*` channels that it does not publish to (`akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-104` vs `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:28`; `bbb-shared-notes-server/config/default.yml:31-34`) | — |

### Communications that bypass the broker

| # | From → To | Mechanism | Evidence |
|---|---|---|---|
| P1 | akka-apps → PostgreSQL `bbb_graphql` ← Hasura (bbb-graphql-server) → graphql-middleware → bigbluebutton-html5 | **Shared database** plus GraphQL over WebSocket. akka-apps writes the tables with Slick; Hasura tracks the same database and serves views over it; the middleware proxies the client's GraphQL WebSocket to Hasura. | akka-apps: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/DatabaseConnection.scala:18`, `akka-bbb-apps/src/universal/conf/application.conf:46-51`, table `meeting` `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/MeetingDAO.scala:47`, insert `:107`; Hasura: `bbb-graphql-server/metadata/databases/databases.yaml:19`, view over `meeting` `bbb-graphql-server/bbb_schema.sql:1121-1123`, tracked `bbb-graphql-server/metadata/databases/BigBlueButton/tables/tables.yaml:22`; middleware → Hasura `bbb-graphql-middleware/config/config.yml:35`, `bbb-graphql-middleware/internal/hasura/client.go:96`; html5 → middleware `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:216` |
| P2 | Hasura → graphql-actions; graphql-middleware → graphql-actions | HTTP (Hasura actions; direct POST from the middleware) | `bbb-graphql-server/metadata/actions.yaml:11`; `bbb-graphql-middleware/config/config.yml:37`, `bbb-graphql-middleware/internal/gql_actions/client.go:174` |
| P3 | graphql-middleware → bbb-web | HTTP auth hook `checkGraphqlAuthorization` | `bbb-graphql-middleware/config/config.yml:39`, `bbb-graphql-middleware/internal/bbb_web/client.go:39`, `:53`; endpoint `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ConnectionController.groovy:63` |
| P4 | graphql-middleware → akka-apps | HTTP session-variables hook `/userInfo` | `bbb-graphql-middleware/config/config.yml:41`, `bbb-graphql-middleware/internal/akka_apps/client.go:39`, `:48`; endpoint `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:130` |
| P5 | akka-apps → export-annotations | Redis **list used as a job queue** (`RPUSH exportJobs` / `BLPOP`): point to point, one consumer takes each job | `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/ExportAnnotationsActor.scala:44` → `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:131`; `bbb-export-annotations/config/settings.json:30`, `bbb-export-annotations/master.js:30-34` |
| P6 | bbb-web → record-and-playback; akka-apps → record-and-playback | Redis **keys as a shared store**, read later by the archiver. Two key families with different writers: (a) the `meeting:info:<id>` hash, written by bbb-web through `recordMeetingInfo`; (b) the recorded events, `recording:<id>:<msgid>` hashes plus the `meeting:<id>:recordings` list, written by akka-apps through `recordAndExpire`. Corrected after the audit: the first version attributed (a) to akka-apps. | (a) write `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:636` → `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:95-96`; read `record-and-playback/core/lib/recordandplayback/events_archiver.rb:56-57`. (b) write `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/RedisRecorderActor.scala:48-49` → `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:153-167`; read `record-and-playback/core/lib/recordandplayback/events_archiver.rb:77-85` |
| P7 | export-annotations → bbb-web; shared-notes-server → bbb-web; export-annotations → bbb-pads (external) | HTTP (presentation upload callback; notes export) | `bbb-export-annotations/workers/notifier.js:53`, `:63`, `bbb-export-annotations/config/settings.json:23`; `bbb-shared-notes-server/src/redis/service/uploadPresentation.ts:22`, `:32`; `bbb-export-annotations/workers/collector.js:155`, `:162`, `bbb-export-annotations/config/settings.json:24` |
| P8 | akka-fsesl → FreeSWITCH | ESL over TCP (bbb-fsesl-client) | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:9`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:34` |
| P9 | bbb-web → bbb-learning-dashboard | JSON file written to disk and fetched over HTTP. The activity data reaches bbb-web from akka-apps over `from-akka-apps`; the earlier Open Thread said akka-apps writes the file, but it is bbb-web. | write `bbb-common-web/src/main/java/org/bigbluebutton/api/LearningDashboardService.java:39`, `:43`, called at `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:1338`; read `bbb-learning-dashboard/src/App.js:314` |

## Module level

### Method (recorded commands)
Counts come from `docs-llm/scripts/jvm_root_deps.py`, run from `docs-llm/` on 2026-10-26. It resolves each import, wildcard import (counted only if a type of the target is used), inline FQN and same-package simple name against the top-level types declared in each element.
- `python3 scripts/jvm_root_deps.py`: one element per module.
- `python3 scripts/jvm_root_deps.py --split`: one element per source directory (`src/main/java` and `src/main/scala` separate), which is the granularity at which SonarGraph lists source roots.
- `--no-dup`: drops references whose FQN is declared in both elements.
- `--detail FROM TO`: lists every reference of one edge.
- `--inherit`: lists cross-element `extends`/`implements`. Class headers that span several lines (Scala constructor parameters) are read up to the body's `{`; constructor and type arguments are dropped. The first version read only one line and missed 6 inheritances (audit S2).
- `--lang java`: Java files only.

Build files (what the compiler allows): bigbluebutton-web → bbb-common-message, bbb-common-web (`bigbluebutton-web/build.gradle:102-103`); bbb-common-web → bbb-common-message (`bbb-common-web/project/Dependencies.scala:115`); akka-bbb-apps → bbb-common-message (`akka-bbb-apps/project/Dependencies.scala:117`); akka-bbb-fsesl → bbb-common-message, bbb-fsesl-client (`akka-bbb-fsesl/project/Dependencies.scala:87-88`); bbb-recording-imex → bbb-common-web (`bbb-recording-imex/pom.xml:70-71`). The build graph is acyclic.

### Verdict
**Mostly layered.**
- Per module, without the duplicate-FQN artefact (`--no-dup`), the code dependencies form 3 levels, every one pointing down, with no cycle: L1 {bbb-common-message, bbb-fsesl-client} ← L2 {bbb-common-web, akka-bbb-apps, akka-bbb-fsesl} ← L3 {bigbluebutton-web, bbb-recording-imex}. Each element uses only the level directly below it. The one exception is bigbluebutton-web → bbb-common-message, which exists only in the build file and in Spring XML, not in code (V8).
- Per source directory, as SonarGraph loads them into one module (`--split`), there are 5 levels, 2 cycles of 2, 3 skip calls and 12 inheritances from a lower layer in 6 element pairs (V6, from `python3 scripts/jvm_root_deps.py --split --inherit`). There is no upward dependency.
- SonarGraph's own Graph View differs in two points (see the SonarGraph outcome): an extra compiled-classes root adds a 6th level, and the second "Cycle of 2" does not contain akka-bbb-fsesl.

### Layer assignment (`--split`, all languages, duplicates included, as SonarGraph would resolve them)

| Layer | Elements | Depends on |
|---|---|---|
| L5 | `bigbluebutton-web/grails-app/controllers` | L4 `grails-app/services` (2 files / 2 refs, e.g. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:43`); L3 `bbb-common-web/src/main/java` (4 / 39, e.g. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ConnectionController.groovy:22`) — skip call V3 |
| L4 | `bigbluebutton-web/grails-app/services` | L3 `bbb-common-web/src/main/java` (1 / 4, `bigbluebutton-web/grails-app/services/org/bigbluebutton/web/services/PresentationService.groovy:21`) |
| L4 | `bigbluebutton-web/src/main/groovy` | L3 `bbb-common-web/src/main/java` (2 / 3, `bigbluebutton-web/src/main/groovy/org/bigbluebutton/api/RecordingServiceHelperImp.groovy:33`) |
| L4 | `bbb-recording-imex/src/main/java` | L3 `bbb-common-web/src/main/java` (2 / 8, `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:3`) |
| L3 (cycle) | `bbb-common-web/src/main/java` + `bbb-common-web/src/main/scala` | each other (V1); L2 `bbb-common-message/src/main/scala` (16 / 38, `bbb-common-web/src/main/scala/org/bigbluebutton/api2/MsgBuilder.scala:7`); L1 `bbb-common-message/src/main/java` (2 / 2, `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:57`) — skip call V5 |
| L3 (cycle) | `akka-bbb-apps/src/main/scala` + `akka-bbb-fsesl/src/main/scala` | each other through duplicate FQNs (V2); L2 `bbb-common-message/src/main/scala` (apps 272 / 426, `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:6`; fsesl 5 / 12, `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:3`); L2 `akka-bbb-fsesl/src/main/java` (3 / 8, `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:7`); L1 `bbb-fsesl-client/src/main/java` (1 / 1, `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:9`) — skip call V4 |
| L2 | `bbb-common-message/src/main/scala` | L1 `bbb-common-message/src/main/java` (1 / 1, `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisStorageProvider.scala:11`) |
| L2 | `akka-bbb-fsesl/src/main/java` | L1 `bbb-fsesl-client/src/main/java` (10 / 15, `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:34`) |
| L1 | `bbb-common-message/src/main/java`, `bbb-fsesl-client/src/main/java` | nothing in the Core-JVM module |
| L1 | `bigbluebutton-web/grails-app/init` | nothing (`Application`, `BootStrap` have no code dependency on other roots; isolated) |

akka-bbb-apps has no `src/main/java` directory; its 8 Java files (`core/util/jhotdraw`) sit inside `src/main/scala`.

### The two cycles of 2

**Cycle 1: `bbb-common-web/src/main/java` ↔ `bbb-common-web/src/main/scala`.** A real cycle inside one sbt module that compiles Java and Scala together. Java → Scala: 9 files / 9 references. Scala → Java: 6 files / 22 references.
- Java → Scala: Java services import Scala case classes from `api2.domain`, e.g. `import org.bigbluebutton.api2.domain.UploadedTrack;` at `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:56` (declared at `bbb-common-web/src/main/scala/org/bigbluebutton/api2/domain/TextTracks.scala:7`); `import org.bigbluebutton.api2.domain.RecMeta;` at `bbb-common-web/src/main/java/org/bigbluebutton/api/domain/RecordingMetadata.java:5` (declared at `bbb-common-web/src/main/scala/org/bigbluebutton/api2/domain/Recording.scala:191`); inline FQN `org.bigbluebutton.api2.util.ClientSettingsValidator` at `bbb-common-web/src/main/java/org/bigbluebutton/api/ParamsProcessorUtil.java:1259`.
- Scala → Java: the Scala gateway implements the Java interface and imports Java domain/message types, e.g. `BbbWebApiGWApp ... extends IBbbWebApiGWApp` at `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:31` (interface at `bbb-common-web/src/main/java/org/bigbluebutton/api2/IBbbWebApiGWApp.java:17`); `import org.bigbluebutton.api.domain.{BreakoutRoomsParams, Group, LockSettingsParams}` at `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:6`.
- Command: `python3 scripts/jvm_root_deps.py --split --detail bbb-common-web/src/main/java bbb-common-web/src/main/scala` (and the reverse).

**Cycle 2: `akka-bbb-apps/src/main/scala` ↔ `akka-bbb-fsesl/src/main/scala`.** Not a code dependency. Both processes declare the same 9 fully qualified names in the package `org.bigbluebutton`: `SystemConfiguration`, `Boot`, `ApiService`, `HealthResponse`, `service.HealthzService`, `service.HealthzActor`, `service.HealthMessage`, `service.GetHealthMessage` and `service.GetHealthResponseMessage`.
- Example declarations: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:10` and `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:6`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/service/HealthzService.scala:37` and `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/service/HealthzService.scala:29`.
- Each build compiles its own copy: neither build depends on the other (`akka-bbb-apps/project/Dependencies.scala:117`, `akka-bbb-fsesl/project/Dependencies.scala:87-88`). A tool that loads both source roots into one module cannot tell the copies apart, so every import of these names can resolve across. That gives apps → fsesl (31 files / 38 refs) and fsesl → apps (5 files / 11 refs).
- Example imports: `import org.bigbluebutton.SystemConfiguration` at `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:5`; `import org.bigbluebutton.service.HealthzService` at `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:9`.
- With `--no-dup` the edge disappears in both directions.
- SonarGraph does not show this cycle (screenshot 2026-10-26). `akka-bbb-fsesl/src/main/scala` stands alone at level 4, with one dependency into the level-3 "Cycle of 2", so SonarGraph resolved the duplicated names in one direction only (fsesl → apps copy). Re-checked in the code: the 9 duplicate FQNs and the separate builds are as stated, so the artefact classification holds. Only the prediction that it forms a cycle was wrong.
- Classification: a module-configuration artefact. The structural issue it exposes, duplicated FQNs across two deployables, is recorded under Technical Debt.

Neither cycle appears with `--lang java`: Java alone has no cycle between roots. SonarGraph does show two "Cycle of 2" and places the Scala and Groovy roots in its levels, so it resolves those languages too. Which elements each cycle contains is not visible in the screenshot (see the SonarGraph outcome).

### Violations

| Type | From → To | Evidence |
|---|---|---|
| V1 cycle | `bbb-common-web/src/main/java` ↔ `bbb-common-web/src/main/scala` | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:56`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:31` |
| V2 duplicate-FQN edge (tool artefact). The script predicts a cycle; SonarGraph shows only fsesl/scala → the cycle group holding apps/scala (checklist C2b, divergent) | `akka-bbb-apps/src/main/scala` ↔ `akka-bbb-fsesl/src/main/scala` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:5`; `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:9` |
| V3 skip call | `grails-app/controllers` (L5) → `bbb-common-web/src/main/java` (L3), while controllers → `grails-app/services` (L4) → `bbb-common-web/src/main/java` | `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ConnectionController.groovy:22`; `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:43`; `bigbluebutton-web/grails-app/services/org/bigbluebutton/web/services/PresentationService.groovy:21` |
| V4 skip call | `akka-bbb-fsesl/src/main/scala` (L3) → `bbb-fsesl-client/src/main/java` (L1), while fsesl/scala → `akka-bbb-fsesl/src/main/java` (L2) → fsesl-client | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:9`; `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:7`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:34` |
| V5 skip call | bbb-common-web (L3) → `bbb-common-message/src/main/java` (L1), while common-web → `bbb-common-message/src/main/scala` (L2) → common-message/java | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:57`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:19`; `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisStorageProvider.scala:11` |
| V6 inheritance from a lower layer (2) | `bigbluebutton-web/src/main/groovy` (L4) → `bbb-common-web/src/main/java` (L3) | `bigbluebutton-web/src/main/groovy/org/bigbluebutton/api/RecordingServiceHelperImp.groovy:38` implements `bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingServiceHelper.java:26`; `bigbluebutton-web/src/main/groovy/org/bigbluebutton/presentation/GeneratedSlidesInfoHelperImp.groovy:26` implements `bbb-common-web/src/main/java/org/bigbluebutton/presentation/GeneratedSlidesInfoHelper.java:22` |
| V6 inheritance from a lower layer (4) | `akka-bbb-apps/src/main/scala` (L3) → `bbb-common-message/src/main/scala` (L2) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/pubsub/senders/ReceivedJsonMsgDeserializer.scala:12` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/msgs/Deserializer.scala:10`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/AkkaAppsRedisSubscriberActor.scala:36` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:17`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/ExportAnnotationsActor.scala:37` and `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/RedisRecorderActor.scala:40` extend `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisStorageProvider.scala:5` |
| V6 inheritance from a lower layer (2) | `akka-bbb-fsesl/src/main/scala` (L3) → `bbb-common-message/src/main/scala` (L2) | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/RxJsonMsgDeserializer.scala:10` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/msgs/Deserializer.scala:10`; `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/endpoint/redis/FSESLRedisSubscriberActor.scala:39` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:17` |
| V6 inheritance from a lower layer (1) | `akka-bbb-fsesl/src/main/scala` (L3) → `akka-bbb-fsesl/src/main/java` (L2) | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:14` extends `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/IVoiceConferenceService.java:9` |
| V6 inheritance from a lower layer (2) | `bbb-common-web/src/main/scala` (L3) → `bbb-common-message/src/main/scala` (L2) | `bbb-common-web/src/main/scala/org/bigbluebutton/api2/bus/ReceivedJsonMsgHdlrActor.scala:24` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/msgs/Deserializer.scala:10`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/endpoint/redis/WebRedisSubscriberActor.scala:48` extends `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:17` |
| V6 inheritance from a lower layer (1) | `akka-bbb-fsesl/src/main/java` (L2) → `bbb-fsesl-client/src/main/java` (L1) | `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:19` implements `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/IEslEventListener.java:37` |
| V7 upward dependency | none in code (with `--no-dup`, no edge points to a higher level) | `python3 scripts/jvm_root_deps.py --split --no-dup` |
| V8 skip call (build/configuration only) | bigbluebutton-web (L3) → bbb-common-message (L1); no Groovy file references `common2` | `bigbluebutton-web/build.gradle:102`; `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:31` |

V6 is the complete list from `python3 scripts/jvm_root_deps.py --split --inherit` (6 pairs, 12 inheritances; the number in brackets is the count per pair). The script also lists 2 inheritances inside the bbb-common-web cycle, which are not counted as lower-layer: `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:31` (→ `IBbbWebApiGWApp`) and `bbb-common-web/src/main/scala/org/bigbluebutton/api2/util/RecMetaXmlHelper.scala:24` (→ `RecordingServiceGW`). The audit's correction was "5 pairs (6 inheritances)" from the single-line parser; the multi-line parser adds `RedisSubscriberProvider`/`RedisStorageProvider` subclasses and `VoiceConferenceService`, and with them the sixth pair fsesl/scala → fsesl/java.

V8 is **not drawn** in [view-module-layers.puml](../diagrams/architecture/view-module-layers.puml). The diagram's elements are source directories, and no source directory of bigbluebutton-web holds this dependency: no Groovy file under `grails-app/controllers`, `grails-app/services`, `grails-app/init` or `src/main/groovy` references `common2` (`python3 scripts/jvm_root_deps.py --split` lists no such edge). The dependency is in `bigbluebutton-web/build.gradle:102` and in Spring XML under `grails-app/conf`, which is not a Core-JVM source root. Drawing it would attach a code dependency to an element whose code does not have it.

## Rejected interpretations

| Interpretation | Reason | Evidence |
|---|---|---|
| The system is layered | There is no hierarchy of processes. akka-apps is both the server and the client of the others through paired `to-*`/`from-*` channels (it publishes `to-voice-conf` and subscribes `from-voice-conf`), so no process only "returns results" upward. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:28`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:103` |
| Publish-Subscribe end to end, including the HTML5 client | The client's reads go through PostgreSQL and Hasura GraphQL, not through a broker (P1). Only its writes reach Redis, via Hasura actions → graphql-actions → `to-akka-apps` (P2). | `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:216`; `bbb-graphql-actions/src/index.ts:60` |
| akka-bbb-apps and akka-bbb-fsesl depend on each other | The edge comes only from 9 FQNs declared in both separate builds (V2); neither build references the other. | `akka-bbb-apps/project/Dependencies.scala:117`; `akka-bbb-fsesl/project/Dependencies.scala:87-88` |
| bbb-common-web → bigbluebutton-web (upward) | A first count that resolved wildcard imports by package alone gave 4 such edges: the package `org.bigbluebutton.presentation` exists in both roots and `PageToConvert.java` imports `org.bigbluebutton.presentation.*`. None of the 4 files uses a type declared in bigbluebutton-web (grep for `GeneratedSlidesInfoHelperImp\|RecordingServiceHelperImp`: 0 hits). | `bbb-common-web/src/main/java/org/bigbluebutton/presentation/imp/PageToConvert.java:4` |
| bbb-common-web calls up into bigbluebutton-web at run time, so there is an upward dependency | No such call exists. bigbluebutton-web implements two bbb-common-web interfaces, but neither carries a call upward. (1) `RecordingServiceHelperImp` is never instantiated. The Spring bean `recordingServiceHelper` (`bigbluebutton-web/grails-app/conf/spring/resources.xml:101`) is the bbb-common-web class `org.bigbluebutton.api.util.RecordingMetadataReaderHelper`, injected into `recordingService` (`:169`) through a setter typed `RecordingMetadataReaderHelper`. (2) `GeneratedSlidesInfoHelperImp` is wired (`bigbluebutton-web/grails-app/conf/spring/doc-conversion.xml:122`, `:167`), but `SlidesGenerationProgressNotifier` only null-checks the field and never calls a method on it. Only the static `implements` edges remain, recorded as V6. Corrected after the audit: the first version claimed a Spring-wired run-time callback through `RecordingServiceHelper`. | `bigbluebutton-web/grails-app/conf/spring/resources.xml:101-103`, `:169`; `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:447`; `bbb-common-web/src/main/java/org/bigbluebutton/presentation/imp/SlidesGenerationProgressNotifier.java:147-150`; `bigbluebutton-web/src/main/groovy/org/bigbluebutton/api/RecordingServiceHelperImp.groovy:38` |
| Hasura GraphQL subscriptions are the system's pub/sub broker | Hasura has no topics that publishers write to. Its subscriptions are live queries over tables that akka-apps writes directly, i.e. a shared repository with change notification. | `bbb-graphql-server/bbb_schema.sql:1121`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/MeetingDAO.scala:107` |

## SonarGraph checklist (for the user's manual run)
Status: checklist prepared 2026-10-26. The user's Graph View screenshot of the Core-JVM source roots was compared on 2026-10-26 (outcome below). SonarGraph session 2026-10-27: graph and both cycle groups compared ([outcome below](#sonargraph-outcome-session-2026-10-27); evidence [sonargraph/2026-10-27/architecture/manifest.md](../sonargraph/2026-10-27/architecture/manifest.md)). The cycle groups are collapsed in the screenshot, so their members are inferred from the arrows.

**C1. Expected level split (Graph View, source roots).** Each source directory is one element; L1 = bottom.

| Level | Elements |
|---|---|
| L5 | `bigbluebutton-web/grails-app/controllers` |
| L4 | `bigbluebutton-web/grails-app/services`, `bigbluebutton-web/src/main/groovy`, `bbb-recording-imex/src/main/java` |
| L3 | cycle group `bbb-common-web/src/main/java` + `bbb-common-web/src/main/scala`; cycle group `akka-bbb-apps/src/main/scala` + `akka-bbb-fsesl/src/main/scala` |
| L2 | `bbb-common-message/src/main/scala`, `akka-bbb-fsesl/src/main/java` |
| L1 | `bbb-common-message/src/main/java`, `bbb-fsesl-client/src/main/java`, `bigbluebutton-web/grails-app/init` (isolated) |

Known differences to expect: SonarGraph may place isolated elements (`grails-app/init`) differently. If it loads `grails-app/conf` or test roots, or does not parse Groovy, the bigbluebutton-web elements move (without Groovy they become isolated).

**C2. Expected cycles.**

| # | Elements | Cause (one import per direction) |
|---|---|---|
| C2a | `bbb-common-web/src/main/java` ↔ `bbb-common-web/src/main/scala` | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:56`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:6` |
| C2b | `akka-bbb-apps/src/main/scala` ↔ `akka-bbb-fsesl/src/main/scala` | duplicate FQNs, e.g. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:5`; `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:9`. SonarGraph may also flag the duplicated types themselves. |

If SonarGraph's cycles involve other elements, the divergence must be re-checked in the code (e.g. through a type the script does not resolve, such as Scala implicits or Spring XML if SonarGraph reads it).

**C3. Expected skip calls and upward dependencies.**

| # | Expectation | Evidence |
|---|---|---|
| C3a | skip call present: controllers → `bbb-common-web/src/main/java` | V3 |
| C3b | skip call present: `akka-bbb-fsesl/src/main/scala` → `bbb-fsesl-client/src/main/java` (1 reference) | V4 |
| C3c | skip call present: bbb-common-web → `bbb-common-message/src/main/java` (2 references: `RedisStorageService`) | V5 |
| C3d | absent: bigbluebutton-web → bbb-common-message (build/XML only) | V8 |
| C3e | absent: any dependency from a lower to a higher level, apart from the two cycles | V7 |
| C3f | absent: any bbb-common-web → bigbluebutton-web dependency | Rejected interpretations, row 4 |

### SonarGraph outcome (user's Graph View screenshot, 2026-10-26)
Observed: 6 levels.

| Level | Observed elements |
|---|---|
| 6 | `bigbluebutton-web/grails-app/controllers` |
| 5 | `bbb-recording-imex/src/main/java`, `bigbluebutton-web/grails-app/services`, `bigbluebutton-web/src/main/groovy` |
| 4 | `akka-bbb-fsesl/src/main/scala`; "Cycle of 2" (A) |
| 3 | `bbb-common-message/target/scala-2.13/classes`; "Cycle of 2" (B) |
| 2 | `akka-bbb-fsesl/src/main/java`, `bbb-common-message/src/main/scala` |
| 1 | `bbb-common-message/src/main/java`, `bbb-fsesl-client/src/main/java`, `bigbluebutton-web/grails-app/init` |

Not shown as separate elements: `bbb-common-web/src/main/java`, `bbb-common-web/src/main/scala` and `akka-bbb-apps/src/main/scala`. They must sit inside the two collapsed cycle groups, which hold 4 elements in total, so one member is an element not in my list.

| Item | Expected | Observed | Outcome |
|---|---|---|---|
| C1 level count | 5 levels | 6 levels | **divergent**. The extra root `bbb-common-message/target/scala-2.13/classes` (compiled classes; no `target/` directory exists in this checkout) sits at level 3 between cycle A and `bbb-common-message/src/main/scala`, which adds one level. Not a code finding: it comes from the SonarGraph workspace configuration. |
| C1 controllers | top level | level 6, top | convergent |
| C1 services, groovy, recording-imex | one level below controllers | level 5 | convergent |
| C1 common-web cycle | below the bigbluebutton-web elements | cycle A at level 4 receives the arrows from all four bigbluebutton-web/recording-imex elements | convergent (inferred: these elements depend only on `bbb-common-web/src/main/java` in code) |
| C1 akka-bbb-fsesl/src/main/scala | in a cycle with akka-bbb-apps at the common-web level | alone at level 4, above cycle B | **divergent** (see C2b) |
| C1 `bbb-common-message/src/main/scala`, `akka-bbb-fsesl/src/main/java` | level 2 | level 2 | convergent |
| C1 `bbb-common-message/src/main/java`, `bbb-fsesl-client/src/main/java`, `grails-app/init` | level 1 | level 1 | convergent |
| C2 number of cycles | two cycles of 2 | two "Cycle of 2" | convergent |
| C2a common-web java ↔ scala | one cycle | cycle A (level 4): incoming arrows from controllers, services, groovy, recording-imex; outgoing to the compiled common-message classes, `bbb-common-message/src/main/scala` and `bbb-common-message/src/main/java` | convergent by position and arrows; members not visible |
| C2b akka-apps ↔ akka-fsesl | one cycle (duplicate FQNs) | `akka-bbb-fsesl/src/main/scala` is not in a cycle; it has one arrow into cycle B. Cycle B (level 3) has outgoing arrows to `bbb-common-message/src/main/scala` and `bbb-common-message/src/main/java` | **divergent**. Re-checked in the code: the duplicate FQNs exist (V2), and SonarGraph resolved them one way only. Cycle B must contain `akka-bbb-apps/src/main/scala` (the only remaining root with these dependencies) plus one element I cannot identify from the screenshot. **Open: the user should expand cycle B and report its two members.** |
| C3a controllers → common-web | present | thick arrow controllers → cycle A, plus controllers → services | convergent |
| C3b fsesl/scala → fsesl-client | present (1 reference) | no arrow from `akka-bbb-fsesl/src/main/scala` to `bbb-fsesl-client/src/main/java` is visible | **divergent** (as seen). Re-checked: the import is used (`akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:9`, `:32` `new DefaultManagerConnection`), so V4 holds in the code. The arrow may be hidden behind the fsesl/java → fsesl-client arrow; the user can confirm in SonarGraph's dependency list for that element. |
| C3c common-web → common-message/java | present | thin arrow cycle A → `bbb-common-message/src/main/java` | convergent |
| C3d bigbluebutton-web → common-message | absent | no arrow from any bigbluebutton-web element to a common-message element | convergent |
| C3e upward dependencies | absent | all arrows point to lower levels | convergent |
| C3f common-web → bigbluebutton-web | absent | no arrow from cycle A upward | convergent |

Additional observation: with the 6-level split, `akka-bbb-fsesl/src/main/scala` (level 4) → `akka-bbb-fsesl/src/main/java` and → `bbb-common-message/src/main/scala` (level 2), and cycle A (level 4) → `bbb-common-message/src/main/scala` (level 2), are skip calls in SonarGraph's view. They pass over level 3, which SonarGraph creates for the compiled-classes root and cycle B. In the code-based split (C1) these are adjacent-level dependencies.

Effect on the findings: the module verdict ("mostly layered") and its confidence are unchanged, since every code dependency it rests on was re-checked. V2 now reads as a one-way artefact edge in SonarGraph. One member of cycle B is unexplained until the user expands it.

### SonarGraph outcome (session 2026-10-27)
Evidence: [sonargraph/2026-10-27/architecture/](../sonargraph/2026-10-27/architecture/manifest.md). The graph (`01-graph-Core-JVM.png`) has the same 6-level split as on 2026-10-26. The two cycle groups were selected with their member tooltips.

| Item | Observed | Outcome | File |
|---|---|---|---|
| A2 / C2a cycle A members | `bbb-common-web/src/main/java` + `bbb-common-web/src/main/scala`, level 4 | convergent (members now visible) | `02-cycle-bbb-common-web.png` |
| A1 cycle B members | `akka-bbb-apps/src/main/scala` + `akka-bbb-apps/target/scala-2.13/classes`, level 3 | recorded. The unknown member of 2026-10-26 is the compiled-classes root of the same module (1401 `.class` files of akka-bbb-apps in this checkout, e.g. `akka-bbb-apps/target/scala-2.13/classes/org/bigbluebutton/Boot.class`). The cycle is between two copies of the same types: a workspace artefact, not a code cycle. | `03-cycle-akka-bbb-apps.png` |
| C2b akka-apps ↔ akka-fsesl | `akka-bbb-fsesl/src/main/scala` → cycle B, one way only; not a member | divergent (confirms 2026-10-26; duplicate FQNs resolved one way) | `03-cycle-akka-bbb-apps.png` |
| C1 level count | 6 | divergent. The two `target/` roots add level 3 (`bbb-common-message/target/...`) and hold cycle B together with `akka-bbb-apps/src/main/scala`. | `01-graph-Core-JVM.png` |
| C1 other placements; C3a, C3c–C3f | as on 2026-10-26 | convergent | `01-graph-Core-JVM.png`, `02-cycle-bbb-common-web.png` |
| C3b / A3 fsesl/scala → fsesl-client | arrow not visible; no dependency table of the element | not checked | — |

Effect on the findings: unchanged. Both SonarGraph cycles are now explained. Cycle A is the real java ↔ scala cycle of bbb-common-web (C2a). Cycle B is an artefact of loading akka-bbb-apps both as source and as compiled classes. The code cycle C2b is not visible in SonarGraph, because the duplicate FQNs are resolved one way.

## Confidence
- System level, **confirmed**: every channel row cites its configuration and, for each in-repo publisher and subscriber, the publish or subscribe call; every bypass cites the call or configuration. The external ends (bbb-webrtc-sfu, Etherpad, bbb-webhooks, bbb-pads) are outside the repo and stated as such, never as verified participants.
- Module level, **confirmed**: the counts come from the recorded commands above, and each dependency and violation cites an import or declaration. Limitation: the script resolves names syntactically, so Scala implicits, type aliases and reflective/Spring wiring are not counted.
