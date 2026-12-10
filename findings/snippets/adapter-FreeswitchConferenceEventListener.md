# Adapter — `FreeswitchConferenceEventListener` (finding)

Finding: [adapter.md](../adapter.md), row `FreeswitchConferenceEventListener`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:33`, `:160`

Client: `ESLEventListener` holds the adapter as the Target type `ConferenceEventListener` and calls `handleConferenceEvent`; the command classes `GetAllUsersCommand`, `GetUsersStatusCommand`, `ConferenceCheckRecordCommand` and `CheckFreeswitchStatusCommand` call it the same way.

```java
    private final ConferenceEventListener conferenceEventListener;
        // ... (lines 34-159 omitted)
        conferenceEventListener.handleConferenceEvent(pm);
```

### 2. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/events/ConferenceEventListener.java:22-25`

Target: one generic operation for every voice-conference event.

```java
public interface ConferenceEventListener {
	public void handleConferenceEvent(VoiceConferenceEvent event);
	
}
```

### 3. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:30`, `:41-43`, `:156-157`

Adapter: implements the Target, receives the Adaptee `IVoiceConferenceService` in its constructor, and queues each incoming event.

```java
public class FreeswitchConferenceEventListener implements ConferenceEventListener {
  // ... (lines 31-40 omitted)
  public FreeswitchConferenceEventListener(IVoiceConferenceService vcs) {
    this.vcs = vcs;
  }
  // ... (lines 44-155 omitted)
  public void handleConferenceEvent(VoiceConferenceEvent event) {
    queueMessage(event);
```

### 4. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:54`, `:77-79`

Adapter (translation): the queued event is dispatched by `instanceof` and unpacked into the matching typed Adaptee operation.

```java
  private void sendMessageToBigBlueButton(final VoiceConferenceEvent event) {
        // ... (lines 55-76 omitted)
        } else if (event instanceof VoiceUserMutedEvent) {
          VoiceUserMutedEvent evt = (VoiceUserMutedEvent) event;
          vcs.userMutedInVoiceConf(evt.getRoom(), evt.getUserId(), evt.isMuted());
```

### 5. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/IVoiceConferenceService.java:9`, `:40-42`

Adaptee: the interface with one typed operation per event kind and unpacked parameters (14 operations).

```java
public interface IVoiceConferenceService {
  // ... (lines 10-39 omitted)
  void userMutedInVoiceConf(String voiceConfId,
                            String voiceUserId,
                            Boolean muted);
```

### 6. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:36-38`

Creation: the composition root builds the Adaptee and wraps it in the Adapter.

```scala
  val voiceConfService = new VoiceConferenceService(healthz, redisPublisher)

  val fsConfEventListener = new FreeswitchConferenceEventListener(voiceConfService)
```
