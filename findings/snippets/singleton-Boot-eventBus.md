# Singleton — `Boot` via `Boot.eventBus` (finding, probable)

Finding: [singleton.md](../singleton.md), row `Boot` (akka-bbb-apps), via `Boot.eventBus`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:17-19`, `:25`

Singleton (language-imposed): `Boot` is a Scala `object extends App`, so it has one instance; it creates the `ActorSystem` and the `eventBus`.

```scala
object Boot extends App with SystemConfiguration {

  implicit val system = ActorSystem("bigbluebutton-apps-system")
  // ... (lines 20-24 omitted)
  val eventBus = new InMsgBusGW(new IncomingEventBusImp())
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/users/UsersApp.scala:5`, `:103`

Only client: imports `eventBus` straight from the global object and publishes on it.

```scala
import org.bigbluebutton.Boot.eventBus
    // ... (lines 6-102 omitted)
    eventBus.publish(BigBlueButtonEvent(meetingId, SetPresenterInDefaultPodInternalMsg(newPresenterIntId)))
```
