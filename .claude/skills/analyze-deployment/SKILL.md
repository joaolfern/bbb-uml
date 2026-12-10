---
name: analyze-deployment
description: Use when mapping how BigBlueButton is deployed: which processes run, on which nodes and execution environments, which artifacts they come from, and which protocols connect them (UML deployment diagram, the macro view of the system).
---

Definitions:
- Deployment view: the physical structure of the running system. It shows nodes (hardware or execution environments), the artifacts deployed on them, and the communication paths between nodes. It answers "what runs where, and how do the parts reach each other", not "how is the code organised".
- Node: a computational resource. `<<device>>` for a machine (the BBB server, the user's computer); `<<executionEnvironment>>` for software that hosts other software (a JVM, Node.js, the Go runtime, a browser, a web server).
- Artifact: a deployable file produced by the build (a jar/zip, a bundle, a binary, a Debian package) and deployed on a node. `<<manifest>>` links an artifact to the component it implements.
- Communication path: an association between two nodes, labeled with the protocol as a stereotype (`<<HTTPS>>`, `<<WebSocket>>`, `<<Redis RESP>>`, `<<SQL>>`, `<<ESL TCP>>`, `<<SIP/RTP>>`).

Scope:
- The server-side processes built from this repository (one per systemd unit in `build/packages-template/*/` and `record-and-playback/core/systemd/`), the client in the browser, and the infrastructure they need (nginx, Redis, PostgreSQL, FreeSWITCH, media servers).
- Components whose source is not in the repository (`*.placeholder.sh` at the repository root, e.g. FreeSWITCH, bbb-webrtc-sfu, bbb-pads) are drawn as `<<external>>` and cited by their placeholder or by the configuration that points at them.
- One BBB server: draw the single-server installation the packaging produces. Scalelite or other load balancers are an open thread, not part of the view.

Signals (where the evidence is):
- A process exists: its systemd unit (`ExecStart`, `User`, `WorkingDirectory`) in `build/packages-template/<pkg>/*.service`; for JVM processes also the `mainClass` in `build.sbt` / the Grails app.
- Its execution environment: the `ExecStart` interpreter (`java`, `node`, a Go binary, `ruby`), the build file (`build.sbt`, `package.json`, `go.mod`, `Gemfile`).
- Its artifact: the build output named in the packaging (`build/packages-template/<pkg>/build.sh`, `opts-*.sh`).
- How it is reached from outside: the nginx `location` block that proxies to it (`build/packages-template/*/*.nginx`, `bigbluebutton-web/*.nginx`), with its upstream host and port.
- How it reaches others: the host/port in its configuration (`application.conf`, `config.yml`, `settings.json`, `default.yml`, `bigbluebutton.properties`). A communication path needs one cited configuration or call on at least one side.

Reject if:
- a component only exists as a library linked into another process (e.g. `bbb-common-message`, `bbb-fsesl-client`): it is part of the artifact of its host process, not a node or a separate artifact.
- a path is inferred from names only (no configuration, no call).

Evidence required (cite file path and line number):
- for each node: the unit or configuration that proves it runs, and the line naming its runtime.
- for each artifact: the line in the unit or packaging script that names the deployed file or directory.
- for each communication path: the configuration line with the host/port or URL, and the client call or proxy rule that uses it. Reuse the citations of `findings/architecture.md` (channels P1–P9) where they already prove the path.

Output (`findings/deployment.md`):
- a Nodes table: Node | Stereotype | Hosts (artifacts) | Evidence.
- a Communication paths table: From | To | Protocol | Evidence.
- a verdict: how many processes, which are reached through nginx and which only internally, and what is outside the repository.
- Rejected interpretations, with the reason (e.g. libraries mistaken for processes).

Diagram:
- UML deployment diagram `diagrams/architecture/view-deployment.puml`: `node` for devices and execution environments (nested: device contains execution environments), `artifact` for deployed files, communication paths as plain associations (`--`) with the protocol stereotype as the label. Dependencies (`..>`) are not used between nodes.
- Keep it to the macro view: one node per process group, at most about 15 elements. Redis channels, tables and endpoints are not drawn (they are in `view-system-pubsub.puml`).
- Follow the Diagram Output Standard in CLAUDE.md (style include, one evidence comment per element and path).

Snippet:
- `findings/snippets/view-deployment.md`: one part per tier in request order (nginx proxy rule → a unit's `ExecStart` → the configuration that points at Redis/PostgreSQL/FreeSWITCH), verbatim.

Confidence:
- confirmed: every node and path is backed by a cited unit, proxy rule or configuration line.
- probable: the node is confirmed but some paths come from default configuration that an installer may override (say which).
- hypothesis: the node or path is inferred from packaging names only.
