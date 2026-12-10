# Adapter — anonymous `RedisPubSubListener` in `RedisSubscriberProvider` (finding, probable)

Finding: [adapter.md](../adapter.md), row anonymous `RedisPubSubListener` in `RedisSubscriberProvider`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/AkkaAppsRedisSubscriberActor.scala:36`, `:45`

User: a concrete subscriber actor extends the enclosing class and installs the adapter (Lettuce then calls it through the Target, inside the library).

```scala
  extends RedisSubscriberProvider(
  // ... (lines 37-44 omitted)
  addListener(forwardMsgToChannel)
```

### 2. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:6`

Target: the third-party Lettuce `RedisPubSubListener` (only its import is citable).

```scala
import io.lettuce.core.pubsub.RedisPubSubListener
```

### 3. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:17`, `:22`

Adaptee reference: the enclosing class receives the `IncomingJsonMessageBus` as a constructor parameter.

```scala
abstract class RedisSubscriberProvider(
    // ... (lines 18-21 omitted)
    jsonMsgBus:          IncomingJsonMessageBus,
```

### 4. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:35-42`

Adapter: the anonymous class registered with `connection.addListener`; `message(channel, message)` is filtered, wrapped and published on the bus.

```scala
  def addListener(forwardMsgToChannel: String) {
    connection.addListener(new RedisPubSubListener[String, String] {
      def message(channel: String, message: String): Unit = {
        if (channelsToSubscribe.contains(channel)) {
          val receivedJsonMessage = new ReceivedJsonMessage(channel, message)
          jsonMsgBus.publish(IncomingJsonMessage(forwardMsgToChannel, receivedJsonMessage))
        }
      }
```

### 5. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/bus/IncomingJsonMessageBus.scala:9-11`

Adaptee: a Pekko `EventBus` whose interface is `publish(IncomingJsonMessage)`, classified by topic.

```scala
class IncomingJsonMessageBus extends EventBus with LookupClassification {
  type Event = IncomingJsonMessage
  type Classifier = String
```
