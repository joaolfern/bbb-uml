# Deployment View — Findings

Skill: [analyze-deployment](../.claude/skills/analyze-deployment/SKILL.md). Analyzed 2026-12-10 in the main session (claude-opus-5-5), no subagents. Paths are relative to `bbb-source/`.

## Summary

| View | Confidence | Diagram |
|---|---|---|
| Single-server deployment: 9 in-repo processes, nginx, Redis, PostgreSQL, 2 external nodes | probable | [view-deployment.puml](../diagrams/architecture/view-deployment.puml) · snippet: [view-deployment.md](snippets/view-deployment.md) |

## Verdict

The packaging (`build/packages-template/`) produces one server where **9 processes packaged from this repository** run as systemd units, each in its own execution environment. There are 3 JVMs (bbb-web, akka-apps, akka-fsesl), the Hasura engine, a Go binary (graphql-middleware), 3 Node.js processes (graphql-actions, shared-notes-server, export-annotations) and Ruby (record-and-playback workers). They share one Redis and one PostgreSQL server. Every path between processes is TCP on `127.0.0.1`. Eight of the nine are built from this repository's source. The Hasura engine is a binary that the package builds from a Hasura fork (`build/packages-template/bbb-graphql-server/build.sh:27-31`); the repository supplies only its metadata and schema.

- **Public entry:** nginx is the only node the browser talks to. The shipped server block listens on port 80 (HTTP). TLS is added at install time, outside this repository (no `listen 443` or `ssl_certificate` under `build/`). It serves the html5 client and the learning dashboard as static files. It proxies four internal nodes: graphql-middleware (`/graphql`), bbb-web (`/bigbluebutton`), shared-notes-server (`/hocuspocus`) and bbb-webrtc-sfu (`/bbb-webrtc-sfu`).
- **Internal only:** akka-apps, akka-fsesl, Hasura, graphql-actions, export-annotations and the record-and-playback workers have no public nginx location. They are reached through Redis or through local HTTP from other processes.
- **Outside the repository:** FreeSWITCH and bbb-webrtc-sfu (placeholders at the repository root), drawn `<<external>>`. Not drawn: LiveKit, bbb-pads/Etherpad and bbb-webhooks. They are packaged too, but they are outside the macro view (see Open threads).
- The view is the deployment **as shipped**. Several paths come from defaults that an installer can override, and some overrides can move a peer off the server, so they can change the topology, not only the port: akka-apps' HTTP interface and port (`akka-bbb-apps/src/universal/conf/application.conf:84,86`), graphql-actions' Redis host and port and its own listen address (`bbb-graphql-actions/src/config.ts:2-5`), and the optional environment files of Hasura (`build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:16`) and bbb-web (`build/packages-template/bbb-web/bbb-web.service:14`).

## Nodes

| Node | Stereotype | Hosts (artifacts) | Evidence |
|---|---|---|---|
| User's computer / Web browser | device / executionEnvironment | html5-client, learning-dashboard | `build/packages-template/bbb-html5/bbb-html5.nginx.static:2-4`, `build/packages-template/bbb-html5/build.sh:70`, `bbb-learning-dashboard/learning-dashboard.nginx:1-2` |
| BigBlueButton server | device | everything below | `build/packages-template/bbb-html5/bigbluebutton.nginx:1-4` |
| nginx | executionEnvironment | static files, proxy rules | `build/packages-template/bbb-html5/bigbluebutton.nginx:1-3` |
| JVM bbb-web | executionEnvironment | `bigbluebutton-0.10.0.war` (unpacked into `/usr/share/bbb-web`) | `build/packages-template/bbb-web/bbb-web.service:15`, `build/packages-template/bbb-web/build.sh:79,87-90` |
| JVM akka-apps | executionEnvironment | `bbb-apps-akka.deb` (sbt native packager, systemd loader) | `akka-bbb-apps/build.sbt:6,45,59`, `build/packages-template/bbb-apps-akka/build.sh:29-30,42-43` |
| JVM akka-fsesl | executionEnvironment | `bbb-fsesl-akka.deb` | `akka-bbb-fsesl/build.sbt:6,46`, `build/packages-template/bbb-fsesl-akka/build.sh:45,56-57` |
| Go binary graphql-middleware | executionEnvironment | `bbb-graphql-middleware` | `build/packages-template/bbb-graphql-middleware/bbb-graphql-middleware.service:13`, `build/packages-template/bbb-graphql-middleware/build.sh:26,29` |
| Hasura engine | executionEnvironment | graphql-server metadata | `build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:20`, `bbb-graphql-server/metadata/databases/databases.yaml:15` |
| Node graphql-actions | executionEnvironment | `bbb-graphql-actions` (built `dist`) | `build/packages-template/bbb-graphql-actions/bbb-graphql-actions.service:10`, `build/packages-template/bbb-graphql-actions/build.sh:31` |
| Node shared-notes-server | executionEnvironment | `bbb-shared-notes-server` | `build/packages-template/bbb-shared-notes-server/bbb-shared-notes-server.service:9-10` |
| Node export-annotations | executionEnvironment | `bbb-export-annotations` (`master.js`) | `build/packages-template/bbb-export-annotations/bbb-export-annotations.service:9`, `build/packages-template/bbb-export-annotations/build.sh:20` |
| Ruby record-and-playback | executionEnvironment | core scripts (resque workers) | `record-and-playback/core/systemd/bbb-rap-resque-worker.service:9`, `build/packages-template/bbb-record-core/build.sh:28` |
| Redis | executionEnvironment | channels and keys of [architecture.md](architecture.md) | `build/packages-template/bbb-web/bbb-web.service:5`, `bigbluebutton-web/grails-app/conf/bigbluebutton.properties:447-448` |
| PostgreSQL | database | `bbb_graphql` (akka-apps, Hasura), `hasura_app` (Hasura's own metadata database), `blocknote_app` (shared notes) | `akka-bbb-apps/src/universal/conf/application.conf:47-52`, `build/packages-template/bbb-graphql-server/hasura-config.env:1`, `bbb-graphql-server/metadata/databases/databases.yaml:1,6`, `bbb-shared-notes-server/config/default.yml:40-44` |
| FreeSWITCH | external | — | `akka-bbb-fsesl/src/universal/conf/application.conf:22-24`, `freeswitch.placeholder.sh:3` |
| bbb-webrtc-sfu | external | — | `build/packages-template/bbb-webrtc-sfu/webrtc-sfu.nginx:1,10`, `bbb-webrtc-sfu.placeholder.sh:3` |

## Communication paths

| From | To | Protocol | Evidence |
|---|---|---|---|
| Web browser | nginx | HTTP (port 80 as shipped; TLS added outside the repository), WebSocket | `build/packages-template/bbb-html5/bigbluebutton.nginx:2-3`, `build/packages-template/bbb-graphql-middleware/graphql.nginx:4-5` |
| nginx | graphql-middleware | WebSocket | `build/packages-template/bbb-graphql-middleware/graphql.nginx:2,4-5,8`, `bbb-graphql-middleware/config/config.yml:3` |
| nginx | bbb-web | HTTP | `bigbluebutton-web/bbb-web.nginx:2,4` |
| nginx | shared-notes-server | WebSocket | `build/packages-template/bbb-shared-notes-server/bbb-shared-notes-server.nginx:6,17` |
| nginx | bbb-webrtc-sfu | WebSocket | `build/packages-template/bbb-webrtc-sfu/webrtc-sfu.nginx:1,10` |
| graphql-middleware | Hasura | GraphQL WebSocket (through the local nginx load balancer on 8185) | `bbb-graphql-middleware/config/config.yml:35`, `build/packages-template/bbb-graphql-middleware/hasura-loadbalancer.nginx:1-3,11` |
| graphql-middleware | graphql-actions | HTTP | `bbb-graphql-middleware/config/config.yml:37` |
| graphql-middleware | bbb-web | HTTP (auth hook) | `bbb-graphql-middleware/config/config.yml:39` |
| graphql-middleware | akka-apps | HTTP (session variables) | `bbb-graphql-middleware/config/config.yml:41`, `akka-bbb-apps/src/universal/conf/application.conf:85`, `bbb-graphql-middleware/internal/akka_apps/client.go:39-48`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:130` |
| Hasura | graphql-actions | HTTP (actions handler) | `build/packages-template/bbb-graphql-server/hasura-config.env:13`, `bbb-graphql-server/metadata/actions.yaml:11` |
| Hasura | akka-apps | HTTP (auth hook) | `build/packages-template/bbb-graphql-server/hasura-config.env:12`, `akka-bbb-apps/src/universal/conf/application.conf:85` |
| export-annotations | bbb-web | HTTP | `bbb-export-annotations/config/settings.json:23` |
| shared-notes-server | bbb-web | HTTP | `bbb-shared-notes-server/config/default.yml:17-18` |
| bbb-web, akka-apps, akka-fsesl, graphql-middleware, graphql-actions, shared-notes-server, export-annotations, record-and-playback | Redis | RESP | `bigbluebutton-web/grails-app/conf/bigbluebutton.properties:447-448`; `akka-bbb-apps/src/universal/conf/application.conf:38-40`; `akka-bbb-fsesl/src/universal/conf/application.conf:33-34`; `bbb-graphql-middleware/config/config.yml:32`; `bbb-graphql-actions/src/config.ts:2-3`; `bbb-shared-notes-server/config/default.yml:27`; `bbb-export-annotations/config/settings.json:27`; `record-and-playback/core/scripts/bigbluebutton.yml:18-19` |
| bbb-webrtc-sfu | Redis | RESP (akka-apps' end only; the sfu is outside the repo) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:92-93` |
| akka-apps | PostgreSQL | SQL | `akka-bbb-apps/src/universal/conf/application.conf:47-52` |
| Hasura | PostgreSQL | SQL | `bbb-graphql-server/metadata/databases/databases.yaml:19`, `build/packages-template/bbb-graphql-server/hasura-config.env:1` |
| shared-notes-server | PostgreSQL | SQL | `bbb-shared-notes-server/config/default.yml:40-44` |
| akka-fsesl | FreeSWITCH | ESL TCP | `akka-bbb-fsesl/src/universal/conf/application.conf:22-24` |

## Rejected interpretations

| Candidate | Reason | Evidence |
|---|---|---|
| `bbb-common-message` as a node | A library published and linked into the JVM processes, with no unit of its own | `build/packages-template/bbb-apps-akka/build.sh:13-21` (version rewritten into the consumers' `build.sbt` and `build.gradle` files, then `sbt publish`), `akka-bbb-apps/project/Dependencies.scala:117`, `bigbluebutton-web/build.gradle:102` |
| `bbb-fsesl-client` as a node | A Java library inside akka-fsesl's artifact | `akka-bbb-fsesl/build.sbt:6` (one packaged app), `akka-bbb-fsesl/project/Dependencies.scala:88` (linked in), see [architecture.md](architecture.md) module level |
| `bbb-graphql-server` as a separate runtime from Hasura | `bbb-graphql-server.service` only groups instances (`ExecStart=/bin/true`); the process is `hasura-graphql-engine serve` in the templated unit | `build/packages-template/bbb-graphql-server/bbb-graphql-server.service:7,14`, `build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:20`, `build/packages-template/bbb-graphql-server/build.sh:27-31` (the binary is the Hasura fork) |
| learning-dashboard as a server process | Static files served by nginx; it reads a JSON file bbb-web writes (the JSON-file bypass of [architecture.md](architecture.md)), no unit | `bbb-learning-dashboard/learning-dashboard.nginx:1-2` |

## Open threads

- LiveKit (`build/packages-template/bbb-livekit/livekit.nginx:1-2`), Etherpad/bbb-pads (`build/packages-template/bbb-etherpad/notes.nginx:2,10`), bbb-webhooks and bbb-transcription-controller are packaged on the same server but their source is outside the repository. They are left out of the macro view.
- Also packaged but not drawn: bbb-webrtc-recorder (`build/packages-template/bbb-webrtc-recorder/bbb-webrtc-recorder.service`, source outside the repository per `bbb-webrtc-recorder.placeholder.sh:3`) and the LibreOffice document-conversion service (`build/packages-template/bbb-libreoffice-docker/libreoffice.service`).
- export-annotations also calls bbb-pads at `http://127.0.0.1:9002` (`bbb-export-annotations/config/settings.json:24`). The path is not drawn because bbb-pads is outside the macro view.
- Multiple Hasura instances behind the local load balancer (`build/packages-template/bbb-graphql-middleware/hasura-loadbalancer.nginx:5-8`) and multi-server setups (`bigbluebutton-web/loadbalancer.nginx`) are not drawn.

## Confidence

probable: every node is backed by a systemd unit or packaging line, and every path by a configuration line on at least one end, but some paths come from default configuration that an installer may override (the skill's `probable` rule, `.claude/skills/analyze-deployment/SKILL.md:49`). Overridable: akka-apps HTTP (`akka-bbb-apps/src/universal/conf/application.conf:84,86`), graphql-actions → Redis (`bbb-graphql-actions/src/config.ts:2-3`), and the Hasura and bbb-web environment files (`build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:16`, `build/packages-template/bbb-web/bbb-web.service:14`). Downgraded from `confirmed` on 2026-12-10 after the audit ([audit-deployment.md](audit-deployment.md), S1), by user decision.
