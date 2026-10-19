# Facade (rejected) — `RunningMeeting` (presented rejected candidate)

Finding: [facade.md](../facade.md), Rejected Candidates row `RunningMeeting`. Rejection: no delegating methods — a construction-only composition root whose clients use its `actorRef` and `outMsgRouter` directly. Code extracted verbatim with `sed -n` from the repository on 2026-10-19; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:19-36`

Composed models: every model is a `private val` (16 of them, `:21-36`); no method exposes them.

```scala
class RunningMeeting(val props: DefaultProps, outGW: OutMessageGateway,
                     eventBus: InternalEventBus)(implicit val context: ActorContext) {
  private val externalVideoModel = new ExternalVideoModel()
  private val chatModel = new ChatModel()
  private val layouts = new Layouts()
  // ... (lines 24-35 omitted)
  private val timerModel = new TimerModel
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:78-83`

Construction only: it spawns `MeetingActor` and exposes `outMsgRouter` and `actorRef` as plain `val`s; the class ends with no method.

```scala
  private val recordEvents = props.recordProp.record || props.recordProp.keepEvents
  val outMsgRouter = new OutMsgRouter(recordEvents, outGW)

  val actorRef = context.actorOf(MeetingActor.props(props, eventBus, outMsgRouter, liveMeeting), props.meetingProp.intId)

}
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:236-260`

Client: `BigBlueButtonActor` reaches through `RunningMeeting` to its `actorRef` and `outMsgRouter` instead of calling a facade operation.

```scala
    for {
      m <- RunningMeetings.findWithId(meetings, msg.meetingId)
      m2 <- RunningMeetings.remove(meetings, msg.meetingId)
    } yield {
      // Unsubscribe to meeting and voice events.
      eventBus.unsubscribe(m.actorRef, m.props.meetingProp.intId)
        // ... (lines 242-252 omitted)
        m2.outMsgRouter.send(disconnectEvnt)
        // ... (lines 254-259 omitted)
        context.stop(m.actorRef)
```
