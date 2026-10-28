# Adapter — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Detection skill: [`.claude/skills/detect-adapter/SKILL.md`](../.claude/skills/detect-adapter/SKILL.md).

Search mode: **targeted** (2026-10-20). The user asked for one confirmed example, not an inventory: a ranked screening list of up to 8 candidates, verified in rank order, stopping at the first confirmed one. Rank 1 was confirmed, so the search stopped there. This is not an exhaustive search; the unverified ranks below are not findings.

## Presented Example
**`OutMessageGatewayImp`** (akka-bbb-apps) — chosen as the presented example on 2026-10-20 (the targeted search asked for one confirmed example to present). Finding row: see `Presented = yes` below. Diagram: [adapter-OutMessageGatewayImp.puml](../diagrams/design-patterns/adapter-OutMessageGatewayImp.puml) (updated 2026-10-28 to the diagram rules of that date: the forwarder `RunningMeeting` and the test double `OutMsgGWSeq` are omitted with `' omitted:` comments; `OutMessageGatewayImp` is drawn directly below `OutMessageGateway`. Same day, user request: `Boot` and its two «create» arrows are omitted too, because it creates and wires the adapter at startup and runtime wiring is not part of the pattern structure. The SonarGraph items about `Boot` (B7, D1) are unchanged: they record dependencies, not diagram content). Snippet: [snippets/adapter-OutMessageGatewayImp.md](snippets/adapter-OutMessageGatewayImp.md).

### SonarGraph checklist (for the user's manual run)
Status: checklist prepared 2026-10-20; SonarGraph graphs of `OutMessageGateway.scala` and `OutMessageGatewayImp.scala` provided by the user and recorded 2026-10-27 (section E). Dependency tables of `OutMessageGateway.scala`, `OutMessageGatewayImp.scala` and `OutEventBus2.scala` (files `03`–`05`) added to section E on 2026-10-28 from the [SonarGraph audit](audit-sonargraph-adapter.md).

**A. Elements to locate**

| Role | Element | Source |
|---|---|---|
| Target (trait, abstract methods only) | `org.bigbluebutton.core.OutMessageGateway` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:5` |
| Adapter | `org.bigbluebutton.core.OutMessageGatewayImp` (and its companion `object`, factory `apply`) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:14-17`; companion `:7-12` |
| Adaptee | `org.bigbluebutton.core.bus.OutEventBus2`; its event type `BbbOutMessage` (same file) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:9`; `:7` |
| Framework (adaptee's interface) | `org.apache.pekko.event.EventBus`, `LookupClassification` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:4`, `:9` |
| Clients | `core.running.OutMsgRouter`, `core.BigBlueButtonActor`, `endpoint.redis.GraphqlConnectionsActor`, `endpoint.redis.LearningDashboardActor` | see B1 |
| Forwarder (holds the Target, never calls it) | `core.running.RunningMeeting` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:19`, `:79` |
| Composition root | `org.bigbluebutton.Boot` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27`, `:30` |

**B. Dependencies expected to be PRESENT if the finding is correct**

| # | From → To | Evidence |
|---|---|---|
| B1 | 4 clients → `OutMessageGateway` (the Target, not the adapter) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:4`, `:6`, `:8-9`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:39`, `:225`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/GraphqlConnectionsActor.scala:49`, `:100`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/LearningDashboardActor.scala:140`, `:1178` |
| B2 | `OutMessageGatewayImp` → `OutMessageGateway` (implements) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:16` |
| B3 | `OutMessageGatewayImp` → `OutEventBus2` (constructor parameter, `publish` calls) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:15`, `:20`, `:24` |
| B4 | `OutMessageGatewayImp` → `BbbOutMessage` (creates the envelope) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:20`, `:24` |
| B5 | `OutMessageGatewayImp` → `SystemConfiguration` (channel names) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:17`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:32-33` |
| B6 | `OutEventBus2` → Pekko `EventBus`, `LookupClassification` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:4`, `:9` |
| B7 | `Boot` → `OutEventBus2` and `Boot` → `OutMessageGatewayImp` (creation) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27`, `:30` |

**C. Dependencies expected to be ABSENT**

| # | From → To | Evidence (grep, 2026-10-20) |
|---|---|---|
| C1 | any client in B1 → `OutMessageGatewayImp` | in main code `OutMessageGatewayImp` is named only in its own file and `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:30` |
| C2 | any client in B1 → `OutEventBus2` | in main code `OutEventBus2` is named only in its own file, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:9`, `:15` and `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27` |
| C3 | `OutEventBus2` → `OutMessageGateway` / `OutMessageGatewayImp` (the adaptee does not know the adapter) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:3-5` imports only Pekko and `common2.msgs`; no file in `core/bus/` imports `org.bigbluebutton.core.*` |
| C4 | `OutMessageGateway` → `core.bus` (the Target does not know the adaptee) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:3` imports only `BbbCommonEnvCoreMsg` |

**D. Known exceptions — expected in SonarGraph, not divergences**

| # | What SonarGraph will show | Why it does not contradict the finding | Evidence |
|---|---|---|---|
| D1 | `Boot` → `OutEventBus2` beyond creation (`subscribe` calls) | The composition root registers subscriber actors through the adaptee's own Pekko interface; this shows the adaptee is used elsewhere as it is, which is why it is adapted rather than changed | `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:48`, `:80-82`, `:84`, `:87` |
| D2 | `BigBlueButtonActor` → package `core.bus` | Wildcard import for other bus types (`InternalEventBus`, `BbbMsgRouterEventBus`), not `OutEventBus2` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:10`, `:38` |
| D3 | Low afferent coupling of `OutMessageGateway` (5 main-code classes) although ~300 `outGW.send` calls exist | The message handlers call `OutMsgRouter`, a client of the Target, not the Target itself | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/message/handlers/EjectUserFromVoiceCmdMsgHdlr.scala:12`, `:27`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:79` |
| D4 | `RunningMeeting` → `OutMessageGateway` | Forwards the Target to `OutMsgRouter`; does not call it | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:19`, `:79` |
| D5 | Test code: `OutMsgGWSeq` → `OutMessageGateway` (implements); `BigBlueButtonActorTestsSpec` → `OutEventBus2` | A test double of the Target (supports the claim that clients depend on the Target only); exclude test sources if the check is run on main code | `akka-bbb-apps/src/test/scala/org/bigbluebutton/core/OutMsgGWSeq.scala:4`; `akka-bbb-apps/src/test/scala/org/bigbluebutton/core/BigBlueButtonActorTestsSpec.scala:26` |

**E. Results** (user's SonarGraph run, provided 2026-10-27: graph of `OutMessageGateway.scala`, graph of `OutMessageGatewayImp.scala`, and the incoming and outgoing dependency tables of `OutMessageGateway.scala`, `OutMessageGatewayImp.scala` and `OutEventBus2.scala`, all complete)

Evidence files: [sonargraph/2026-10-27/patterns/adapter-OutMessageGatewayImp/](../sonargraph/2026-10-27/patterns/adapter-OutMessageGatewayImp/manifest.md): `01-graph-in-OutMessageGateway.png`, `02-graph-out-OutMessageGatewayImp.png`, `03-deps-in-out-OutMessageGateway.png` (`.tsv`), `04-deps-in-out-OutMessageGatewayImp.png` (`.tsv`), `05-deps-in-out-OutEventBus2.png` (`.tsv`; shows both panes). Tables `03`–`05` were added on 2026-10-28 from the [SonarGraph audit](audit-sonargraph-adapter.md). SonarGraph counts per file, so `BbbOutMessage` (declared in `OutEventBus2.scala`) shows up as the `OutEventBus2.scala` edge.

| # | Observed | Outcome |
|---|---|---|
| B1 | `01`, `03`: `OutMsgRouter`, `BigBlueButtonActor`, `GraphqlConnectionsActor`, `LearningDashboardActor` → `OutMessageGateway` | convergent |
| B2 | `03` Incoming, `04` Outgoing: `OutMessageGatewayImp` → `OutMessageGateway`, `Implements 1` (the graphs `01`, `02` show the edge but not its kind) | convergent |
| B3, B4 | `02`, `04`: `OutMessageGatewayImp` → `OutEventBus2.scala` (`Aggregated 10`; the file also declares `BbbOutMessage`) | convergent |
| B5 | `02`, `04`: `OutMessageGatewayImp` → `SystemConfiguration.scala` (`Aggregated 2`). `org.bigbluebutton.SystemConfiguration` also exists with the same FQN in `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/SystemConfiguration.scala`; the row shows no path, so which copy it resolves to cannot be read | convergent |
| B6 | `05` Outgoing: `OutEventBus2` → `EventBus` (`Implements 1`), `LookupClassification` (`Aggregated 6`), both External [Java] | convergent |
| B7 | `04` Incoming: `Boot` → `OutMessageGatewayImp` (`Aggregated 5`); `05` Incoming: `Boot` → `OutEventBus2` (`Aggregated 11`) | convergent |
| C1 | `04` Incoming (complete): the only incoming file of `OutMessageGatewayImp.scala` is `Boot.scala`; all clients point to the Target (`01`, `03`), none to the adapter | convergent |
| C2 | `05` Incoming (complete): only `Boot.scala` and `OutMessageGatewayImp.scala` reach `OutEventBus2.scala`; no client | convergent |
| C3 | `03`, `04` Incoming (complete): no `OutEventBus2.scala` row; `05` Outgoing: only Core-JVM target is `CoreMsgs.scala` | convergent |
| C4 | `01`, `03` Outgoing (complete): `OutMessageGateway` → `CoreMsgs.scala` only; nothing in `core.bus` | convergent |
| D1 | `05` Incoming: `Boot` → `OutEventBus2` (`Aggregated 11`; does not separate creation at `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27` from the `subscribe` calls at `:48`, `:80-82`, `:84`, `:87`) | expected exception |
| D3, D4 | `01`, `03`: 6 incoming files: the 4 clients, the adapter and the forwarder `RunningMeeting` | expected exception |
| unlisted | `01`, `03`: `OutMessageGateway` → `CoreMsgs.scala` (`Aggregated 2`) | unlisted, no effect: parameter type `BbbCommonEnvCoreMsg` of `send` / `record` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:3`, `:7`, `:9`) |
| unlisted | `04`: `OutMessageGatewayImp` → `CoreMsgs.scala` (`Aggregated 2`) | unlisted, no effect: same parameter type (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:4`, `:19`, `:23`) |
| unlisted | `05`: `OutEventBus2` → `CoreMsgs.scala` (`Aggregated 12`) | unlisted, no effect: payload type of `BbbOutMessage` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:5`, `:7`) |
| unlisted | `02`: self-loop on `OutMessageGatewayImp.scala` | unlisted, no effect: the companion `object`'s `apply` creates the class in the same file (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:7-11`) |
| D2 | no screenshot of `BigBlueButtonActor.scala`'s outgoing edges (`05` shows only that it does not reach `OutEventBus2.scala`) | not checked |
| D5 | test sources not loaded in Core-JVM | not checked |

**Verdict and confidence unchanged: Adapter, confirmed.**

## Screening Candidates
Ranked list built on 2026-10-20 from the Facade rows rejected as single-class wrappers ([facade.md](facade.md), Rejected Candidates), a name search (`Adapter`, `Wrapper`, `Translator` as a class/object/trait name in Scala, Java, Go, Ruby, Groovy, TS/JS; the many `*Wrapper` hits in `bigbluebutton-html5/**/styles.*` are styled-components and were discarded) and the structural signal "implements one type, holds a field of an unrelated type". Project code central to the system ranks higher.

Ranks 2–5 were not verified in rank order (the search stopped at rank 1), but each of those classes is 8–30 lines and was read in full during screening, which was enough to apply a reject rule; they are listed under Rejected Candidates. Ranks 6–8 are **unverified** and are not findings.

| Rank | Class | Subsystem | Signal found | Evidence | Status |
|---|---|---|---|---|---|
| 1 | `OutMessageGatewayImp` | akka-bbb-apps (outbound messages) | implements `OutMessageGateway`, holds an `OutEventBus2` (Pekko `EventBus`) received in the constructor | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:14-16` | confirmed |
| 2 | `InMsgBusGW` | akka-bbb-apps (inbound bus) | implements `InternalEventBus`, holds an `IncomingEventBusImp` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/InMsgBusGW.scala:5` | rejected (screening read) |
| 3 | `MessageSender` | bbb-common-message (Redis) | wraps one `RedisPublisher`; facade-rejected wrapper | `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/MessageSender.scala:3` | rejected (screening read) |
| 4 | `RedisPublisher` | bbb-common-message (Redis) | wraps one Lettuce pub/sub connection; facade-rejected wrapper | `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisPublisher.scala:6-15`, `:21` | rejected (screening read) |
| 5 | `OutMsgRouter` | akka-bbb-apps (meeting output) | holds one `OutMessageGateway`; facade-rejected wrapper | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6` | rejected (screening read) |
| 6 | `BigBlueButton::RedisWrapper` | record-and-playback (events archiver) | name `Wrapper`; wraps one `Redis` client "so we can mock"; Ruby, so no declared Target type | `record-and-playback/core/lib/recordandplayback/events_archiver.rb:32-43` | not verified |
| 7 | `VoiceActivityAdapter` | bigbluebutton-html5 (voice activity) | name `Adapter`; React component that feeds a voice-activity hook into three store dispatchers | `bigbluebutton-html5/imports/ui/core/adapters/voice-activity.tsx:22` | not verified |
| 8 | `BezierWrapper` | akka-bbb-apps (whiteboard geometry, jhotdraw port) | name `Wrapper` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/jhotdraw/BezierWrapper.java:7` | not verified |

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Adapter (object adapter; deliberate, project-owned; the adaptee's interface is fixed by the Pekko framework) | `OutMessageGatewayImp` (akka-bbb-apps) | Target `OutMessageGateway` (`send(msg)`, `record(msg)`: "emit a core message"); Adapter `OutMessageGatewayImp`; Adaptee `OutEventBus2`, a Pekko `EventBus` with `LookupClassification` whose interface is `publish(event: BbbOutMessage)` / `subscribe(actor, topic)`; translation: `send(msg)` → `publish(BbbOutMessage(outBbbMsgMsgChannel, msg))`, `record(msg)` → `publish(BbbOutMessage(recordServiceMessageChannel, msg))` (different method name, message wrapped into the bus's topic envelope, channel chosen by the adapter); clients holding the Target type: `OutMsgRouter` (used by the meeting's message handlers), `BigBlueButtonActor`, `GraphqlConnectionsActor`, `LearningDashboardActor`; created in `Boot` with the bus; the bus is also used directly through its own interface by `Boot` (subscribers), so it is adapted, not changed; a test double `OutMsgGWSeq` implements the same Target; history (git, context only — consistent with the verdict): the client-facing `send` is older than the adaptee. `e52e6e7f43` (2015-07-08, "put message sender and recorders into actors to isolate meeting actor…") added `OutMessageGateway` as a concrete class whose `send(msg: IOutMessage)` forwarded to an `OutMessageGatewayActor` (no Target type, no bus); `4a10f04f8b` (2015-10-23, "use akka event bus for messages") switched that class to the Akka `OutgoingEventBus` (`send` → `publish(BigBlueButtonOutMessage("outgoingMessageChannel", msg))`) while `BigBlueButtonActor` already held `outGW: OutMessageGateway`; `c0e4a4d681` (2017-05-12, "handle json message in akka apps") added `OutEventBus2` for the new JSON messages, and the class held both buses (overloaded `send`); `e7d1bd6a26` (2017-07-13, "make outgwbus replaceable for testing") split it into the trait `OutMessageGateway` and `OutMessageGatewayImp` over three buses (`OutgoingEventBus`, `OutEventBus2`, `RecordingEventBus`) and added `OutMsgGWSeq` in the same commit, so the Target/Adapter split was made for test substitution; `10c4846b92` (2017-07-21, "provide a way to filter messages we want to record") reduced the adapter to the single adaptee `OutEventBus2` (`record` moved from `RecordingEventBus` to `OutEventBus2` on `recordServiceMessageChannel`) and added `OutMsgRouter`; `158fb6c7b2` (2017-12-04, "cleanup of old java messages and other unused code") deleted `OutgoingEventBus` and `OutMessageGatewayActor`; `90eef86bc1` (2023-08-31, "Use Pekko in bbb-common-message, bbb-common-web, and akka-apps") changed only the bus's imports from Akka to Pekko. So the backend behind `send` was replaced twice (actor → `OutgoingEventBus` → `OutEventBus2`) while clients kept calling the same operation, and the Target exists as a separate type only since 2017-07-13 | Target: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:5`, `:7`, `:9`; adapter: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:14-17` (implements `:16`), adaptee parameter `:15`, translation `:19-21`, `:23-25`; adaptee: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:9` (Pekko `EventBus` imported `:4`), event type `:7`, `:10`, classifier `:11`, `:15`; channels: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:32-33`; clients through the Target: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6`, `:8-9`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:39`, `:225`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/GraphqlConnectionsActor.scala:49`, `:100`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/LearningDashboardActor.scala:140`, `:1178`; creation with the adaptee: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27`, `:30`, passed on as the Target `:64`, `:69`, `:93`; adaptee used directly: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:48`, `:80-82`, `:84`, `:87`; test double: `akka-bbb-apps/src/test/scala/org/bigbluebutton/core/OutMsgGWSeq.scala:4` | confirmed | yes | [adapter-OutMessageGatewayImp.puml](../diagrams/design-patterns/adapter-OutMessageGatewayImp.puml) · snippet: [adapter-OutMessageGatewayImp.md](snippets/adapter-OutMessageGatewayImp.md) |

Uncertainty, stated explicitly: the incompatibility resolved is small (method name, envelope, channel choice), and the Target has one production implementation. It is still an Adapter by the skill's rules: Target and Adaptee are different types with different operations, every Target call is translated, clients depend only on the Target, and the Adaptee's interface comes from Pekko's `EventBus`.

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
| `InMsgBusGW` (akka-bbb-apps) | Adapter | Not an Adapter: every method passes through with the same name and parameters (`publish(event)`, `subscribe(actorRef, topic)`, `unsubscribe(actorRef, topic)`) to the wrapped Pekko bus, so there is no incompatibility to resolve; it only hides the concrete bus type behind `InternalEventBus` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/InMsgBusGW.scala:5-16`; adaptee `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/IncomingEventBusImp.scala:7`; interface `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/InternalEventBus.scala:8-13` |
| `MessageSender` (bbb-common-message) | Adapter | Not an Adapter: implements no Target type (no `extends`); `send(channel, data)` calls `publisher.publish(channel, data)` with the same parameters, a rename only | `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/MessageSender.scala:3`, `:5-6` |
| `RedisPublisher` (bbb-common-message) | Adapter | Not an Adapter: its supertypes `RedisClientProvider` / `RedisConnectionHandler` are connection base classes, not a Target its clients use (clients hold the concrete `RedisPublisher`); `publish(channel, data)` passes the same parameters to Lettuce's `async().publish` | `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisPublisher.scala:6-15`, `:25-27`; client by concrete type `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/MessageSender.scala:3` |
| `OutMsgRouter` (akka-bbb-apps) | Adapter | Not an Adapter: implements no Target type; it is a client of the Target `OutMessageGateway` that adds the "also record?" decision, not a translation to a different interface | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6-10` |
