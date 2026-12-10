# Adapter — `VoiceConferenceService` (finding)

Finding: [adapter.md](../adapter.md), row `VoiceConferenceService`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:39`, `:73`

Client: `FreeswitchConferenceEventListener` holds the adapter as the Target type `IVoiceConferenceService` and calls a typed operation on it.

```java
  private final IVoiceConferenceService vcs;
          // ... (lines 40-72 omitted)
          vcs.voiceConfRunning(evt.getRoom(), evt.isRunning());
```

### 2. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/IVoiceConferenceService.java:9`, `:15-16`

Target: the Java interface with one typed operation per voice-conference event.

```java
public interface IVoiceConferenceService {
  // ... (lines 10-14 omitted)
  void voiceConfRunning(String voiceConfId,
                        Boolean running);
```

### 3. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:12-14`

Adapter: the Scala implementation of the Target, receiving the Adaptee `RedisPublisher` as the constructor parameter `sender`.

```scala
class VoiceConferenceService(healthz: HealthzService,
                              sender: RedisPublisher,
                            ) extends IVoiceConferenceService with SystemConfiguration {
```

### 4. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/VoiceConferenceService.scala:63`, `:67-69`, `:74-75`

Adapter (translation): the typed call is turned into header + body + envelope, serialized to JSON and published on a fixed Redis channel.

```scala
  def voiceConfRunning(
    // ... (lines 64-66 omitted)
    val header = BbbCoreVoiceConfHeader(VoiceConfRunningEvtMsg.NAME, voiceConfId)
    val body = VoiceConfRunningEvtMsgBody(voiceConfId, running.booleanValue())
    val envelope = BbbCoreEnvelope(VoiceConfRunningEvtMsg.NAME, Map("voiceConf" -> voiceConfId))
    // ... (lines 70-73 omitted)
    val json = JsonUtil.toJson(msgEvent)
    sender.publish(fromVoiceConfRedisChannel, json)
```

### 5. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisPublisher.scala:6`, `:25-28`

Adaptee: the generic Redis publisher, `publish(channel, data)` with a raw string payload.

```scala
class RedisPublisher(
  // ... (lines 7-24 omitted)
  def publish(channel: String, data: String) {
    val async = connection.async()
    async.publish(channel, data)
  }
```

### 6. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:36`

Creation: the composition root builds the adapter with the Adaptee (and the second collaborator `healthz`).

```scala
  val voiceConfService = new VoiceConferenceService(healthz, redisPublisher)
```
