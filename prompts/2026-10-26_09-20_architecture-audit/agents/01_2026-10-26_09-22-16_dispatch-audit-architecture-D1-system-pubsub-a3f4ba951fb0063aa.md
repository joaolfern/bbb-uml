Agent prompt: Read the file /tmp/claude-1000/-home-joaolfern-dev-joao-bbb-uml-docs-llm/fdb8221d-8029-4763-b40d-ec8141064be8/scratchpad/audit/D1-system-pubsub.md and follow its instructions exactly. It contains the finding to audit and your full task. Reply in the format it specifies.

--- Contents of D1-system-pubsub.md ---

# Diagram to audit: docs-llm/diagrams/architecture/view-system-pubsub.puml

The finding it depicts (system level), copied verbatim from the findings file:

| Scope | Question | Verdict | Confidence |
|---|---|---|---|
| System | How do the subsystems communicate? | **Partly Publish-Subscribe.** The server processes (bbb-web, akka-apps, akka-fsesl, graphql-middleware, graphql-actions, shared-notes-server, export-annotations, record-and-playback) exchange messages over named Redis pub/sub channels, with akka-apps on one end of every channel that has a subscriber in this repo. The HTML5 client never touches the broker: it reads through a shared PostgreSQL database that akka-apps writes and Hasura serves over GraphQL. Synchronous HTTP hooks, a Redis job queue, Redis keys used as a shared store and ESL TCP to FreeSWITCH bypass the broker too. | confirmed |

## System level

### Verdict
The **server-side** inter-process communication follows **Publish-Subscribe**:
- Broker: a single Redis server. JVM processes use the Lettuce client through `RedisPublisher.publish` → `async.publish` (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisPublisher.scala:25-27`) and `RedisSubscriberProvider.subscribe` → `async.subscribe` per configured channel (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:51-54`). Go uses go-redis (`bbb-graphql-middleware/internal/websrv/rediscli.go:50`), Node uses node-redis (`bbb-graphql-actions/src/index.ts:60`, `bbb-shared-notes-server/src/redis/publisher.ts:38`), Ruby uses redis-rb (`record-and-playback/core/lib/recordandplayback/events_archiver.rb:153`).
- Topics are named channels configured per process (e.g. `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:86-99`). Publishers address only a channel name and a JSON envelope; no publisher holds a reference to a subscriber (each side is a separate OS process and build).
- Subscription management: subscribers register at start-up (table below). In-repo code never unsubscribes from a Redis channel; the `unsubscribed` callbacks only log (`bbb-common-web/src/main/scala/org/bigbluebutton/api2/endpoint/redis/WebRedisSubscriberActor.scala:73`).
- Topology: **hub-and-spoke**. akka-apps subscribes to `to-akka-apps`, `from-voice-conf` and `from-sfu` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-104`) and publishes on every `from-akka-apps*` / `to-*` channel (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:28`, `:58`, `:76`, `:78`). No other pair of in-repo processes shares a channel without akka-apps.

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
| P6 | akka-apps → record-and-playback | Redis **keys as a shared store** (meeting info hash and recorded events) read later by the archiver | `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:95-96`, `:153`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/RedisRecorderActor.scala:48-49`; read `record-and-playback/core/lib/recordandplayback/events_archiver.rb:57` |
| P7 | export-annotations → bbb-web; shared-notes-server → bbb-web; export-annotations → bbb-pads (external) | HTTP (presentation upload callback; notes export) | `bbb-export-annotations/workers/notifier.js:53`, `:63`, `bbb-export-annotations/config/settings.json:23`; `bbb-shared-notes-server/src/redis/service/uploadPresentation.ts:22`, `:32`; `bbb-export-annotations/workers/collector.js:155`, `:162`, `bbb-export-annotations/config/settings.json:24` |
| P8 | akka-fsesl → FreeSWITCH | ESL over TCP (bbb-fsesl-client) | `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:9`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:34` |
| P9 | bbb-web → bbb-learning-dashboard | JSON file written to disk and fetched over HTTP. The activity data reaches bbb-web from akka-apps over `from-akka-apps`; the earlier Open Thread said akka-apps writes the file, but it is bbb-web. | write `bbb-common-web/src/main/java/org/bigbluebutton/api/LearningDashboardService.java:39`, `:43`, called at `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:1338`; read `bbb-learning-dashboard/src/App.js:314` |

## Your task
You are independently auditing one UML diagram (PlantUML) from an architecture-style analysis of BigBlueButton.

- Repository root (read-only): `/home/joaolfern/dev/joao/bbb-uml`. Paths are relative to it.
- Detection skill: `/home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/analyze-architecture-style/SKILL.md`. Read it first; its "Diagram" section says what the diagram must show.
- Independence: besides the skill and the `.puml` named below (and `docs-llm/diagrams/style.iuml` it includes), do NOT read anything under `docs-llm/`. Do not create or modify any file.

Check every element and every arrow in the `.puml`:
1. It has a `' evidence: path:line` comment directly above it (header abbreviations such as `'   GW = path/File.scala` may be used).
2. The cited code shows that element or relationship (open it).
3. Nothing drawn contradicts the finding text above or goes beyond it (an element, channel, arrow or label the finding does not support), and nothing the finding states as part of the view is missing.

Return exactly one result for the diagram, listing each element or arrow that fails (by `.puml` line):
- `holds`; `reason-imprecise` (diagram right overall, but some element/label/evidence comment does not match the code or the finding); `verdict-wrong` (the diagram contradicts the code); `evidence-invalid` (an evidence comment does not show what is drawn).

Format your reply as:
RESULT: <one of the four>
EXPLANATION: ... (at most ~250 words)
FAILING ITEMS: `.puml:line` — reason; ...
EVIDENCE: `path:line`; ...
