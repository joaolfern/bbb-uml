# Facade — `BbbWebApiGWApp` (presented example)

Finding: [facade.md](../facade.md), row `BbbWebApiGWApp` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-19; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:683`

Client: `MeetingService` calls one facade method to create a meeting.

```java
    gw.createMeeting(m.getInternalId(), m.getExternalId(), m.getParentMeetingId(), m.getName(), m.isRecord(),
```

### 2. `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:125-308`

Facade method: `createMeeting` only builds a message and publishes it on an internal bus.

```scala
  def createMeeting(meetingId: String, extMeetingId: String, parentMeetingId: String, meetingName: String,
    // ... (lines 126-306 omitted)
    val event = MsgBuilder.buildCreateMeetingRequestToAkkaApps(defaultProps)
    msgToAkkaAppsEventBus.publish(MsgToAkkaApps(toAkkaAppsChannel, event))
```

### 3. `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:39-84`

What the facade hides: the buses, actors and Redis publisher it creates and wires in its constructor (outbound path).

```scala
  private val jsonMsgToAkkaAppsBus = new JsonMsgToAkkaAppsBus
  // ... (lines 40-55 omitted)
  private val redisPublisher = new RedisPublisher(system, "BbbWebPub", redisConfig)

  private val msgSender: MessageSender = new MessageSender(redisPublisher)
  private val messageSenderActorRef = system.actorOf(MessageSenderActor.props(msgSender), "messageSenderActor")

  jsonMsgToAkkaAppsBus.subscribe(messageSenderActorRef, toAkkaAppsJsonChannel)
  // ... (lines 62-65 omitted)
  private val msgToAkkaAppsEventBus = new MsgToAkkaAppsEventBus
  // ... (lines 67-79 omitted)
  private val msgToAkkaAppsToJsonActor = system.actorOf(
    MsgToAkkaAppsToJsonActor.props(jsonMsgToAkkaAppsBus), "msgToAkkaAppsToJsonActor"
  )

  msgToAkkaAppsEventBus.subscribe(msgToAkkaAppsToJsonActor, toAkkaAppsChannel)
```
