# Adapter — `OutMessageGatewayImp` (presented example)

Finding: [adapter.md](../adapter.md), row `OutMessageGatewayImp` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-20; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6-9`

Client: holds the gateway as the Target type `OutMessageGateway` and calls `send` / `record` on it.

```scala
class OutMsgRouter(record: Boolean, val outGW: OutMessageGateway) {
  def send(msg: BbbCommonEnvCoreMsg): Unit = {
    outGW.send(msg)
    if (record) outGW.record(msg)
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:5-10`

Target: the interface clients depend on, "send or record a core message".

```scala
trait OutMessageGateway {

  def send(msg: BbbCommonEnvCoreMsg): Unit

  def record(msg: BbbCommonEnvCoreMsg): Unit
}
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:14-25`

Adapter: implements the Target, receives the Adaptee `OutEventBus2` in its constructor, and translates each call into `publish` of a `BbbOutMessage` envelope on a fixed channel.

```scala
class OutMessageGatewayImp(
    outBus2: OutEventBus2
) extends OutMessageGateway
  with SystemConfiguration {

  def send(msg: BbbCommonEnvCoreMsg): Unit = {
    outBus2.publish(BbbOutMessage(outBbbMsgMsgChannel, msg))
  }

  def record(msg: BbbCommonEnvCoreMsg): Unit = {
    outBus2.publish(BbbOutMessage(recordServiceMessageChannel, msg))
  }
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:7-11`

Adaptee: a Pekko `EventBus`, whose interface (`publish(event)`, `subscribe(subscriber, classifier)`) is fixed by the framework and takes a topic-classified `BbbOutMessage`.

```scala
case class BbbOutMessage(val topic: String, val payload: BbbCommonEnvCoreMsg)

class OutEventBus2 extends EventBus with LookupClassification {
  type Event = BbbOutMessage
  type Classifier = String
```

### 5. `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27-30`

Creation: the composition root builds the Adaptee and wraps it in the Adapter.

```scala
  val outBus2 = new OutEventBus2
  // ... (lines 28-29 omitted)
  val outGW = new OutMessageGatewayImp(outBus2)
```
