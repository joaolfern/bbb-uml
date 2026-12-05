Agent prompt: Read the file /tmp/claude-1000/-home-joaolfern-dev-joao-bbb-uml-docs-llm/fdb8221d-8029-4763-b40d-ec8141064be8/scratchpad/audit/S1-system-verdict.md and follow its instructions exactly. It contains the finding to audit and your full task. Reply in the format it specifies.

--- Contents of S1-system-verdict.md ---

# Finding to audit (Summary row, confidence confirmed, with the Verdict subsection that supports it)

Copied verbatim from the findings file:

| Scope | Question | Verdict | Confidence |
|---|---|---|---|
| System | How do the subsystems communicate? | **Partly Publish-Subscribe.** The server processes (bbb-web, akka-apps, akka-fsesl, graphql-middleware, graphql-actions, shared-notes-server, export-annotations, record-and-playback) exchange messages over named Redis pub/sub channels, with akka-apps on one end of every channel that has a subscriber in this repo. The HTML5 client never touches the broker: it reads through a shared PostgreSQL database that akka-apps writes and Hasura serves over GraphQL. Synchronous HTTP hooks, a Redis job queue, Redis keys used as a shared store and ESL TCP to FreeSWITCH bypass the broker too. | confirmed |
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

## Your task
You are independently auditing one finding from an architecture-style analysis of BigBlueButton.

- Repository root (read-only): `/home/joaolfern/dev/joao/bbb-uml`. Every path in the finding is relative to it.
- Detection skill (definitions, signals, violations, confidence rules): `/home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/analyze-architecture-style/SKILL.md`. Read it first.
- Independence: do NOT read anything else under `docs-llm/` (no `findings/`, `REVERSE_ENGINEERING_LOG.md`, `prompts/`, `diagrams/` other than a file named below). Exception: if the finding cites a command `python3 scripts/jvm_root_deps.py ...`, you may read and run `docs-llm/scripts/jvm_root_deps.py` from `docs-llm/`, but judge its output against the source code.
- Do not create or modify any file.

Steps:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict/classification against the skill's signals and violations.
3. Check whether the stated reason is true for this specific case, not just plausible. Where the finding claims absence ("none", "never", "no ..."), search the repository for counter-examples.
4. Return exactly one result, with a short explanation (at most ~200 words) and `path:line` evidence:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason (or a detail of it, e.g. a count or a named participant) does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the finding claims (name the citation).
   Optional refinements that are not errors may be listed separately after the result.

Format your reply as:
RESULT: <one of the four>
EXPLANATION: ...
EVIDENCE: `path:line`; ...
