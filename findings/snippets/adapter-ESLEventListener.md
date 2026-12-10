# Adapter — `ESLEventListener` (finding)

Finding: [adapter.md](../adapter.md), row `ESLEventListener`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:58`, `:510`

Client: the forked ESL library `Client` holds its listeners as the Target type `IEslEventListener` and calls the conference callbacks on them.

```java
    private final List<IEslEventListener> eventListeners = new CopyOnWriteArrayList<IEslEventListener>();
                                        // ... (lines 59-509 omitted)
                                        listener.conferenceEventMute(uniqueId, confName, confSize, event);
```

### 2. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/IEslEventListener.java:37-38`, `:44`, `:71`

Target: the ESL library interface, one callback per FreeSWITCH event kind with the raw `EslEvent`.

```java
public interface IEslEventListener
{
    // ... (lines 39-43 omitted)
    void eventReceived( EslEvent event );
    // ... (lines 45-70 omitted)
    void conferenceEventMute(String uniqueId, String confName, int confSize, EslEvent event);
```

### 3. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:19`, `:35-36`, `:157-160`

Adapter: implements the Target, receives the Adaptee `ConferenceEventListener` in its constructor, and translates an ESL callback into a BBB event object passed to `handleConferenceEvent`.

```java
public class ESLEventListener implements IEslEventListener {
    // ... (lines 20-34 omitted)
    public ESLEventListener(ConferenceEventListener conferenceEventListener) {
        this.conferenceEventListener = conferenceEventListener;
    // ... (lines 37-156 omitted)
    public void conferenceEventMute(String uniqueId, String confName, int confSize, EslEvent event) {
        Integer memberId = this.getMemberId(event);
        VoiceUserMutedEvent pm = new VoiceUserMutedEvent(memberId.toString(), confName, true);
        conferenceEventListener.handleConferenceEvent(pm);
```

### 4. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/events/ConferenceEventListener.java:22-25`

Adaptee: the BBB interface with a single generic operation taking a `VoiceConferenceEvent`.

```java
public interface ConferenceEventListener {
	public void handleConferenceEvent(VoiceConferenceEvent event);
	
}
```
