# Adapter — anonymous `IEslProtocolListener` in ESL `Client` (finding, hypothesis)

Finding: [adapter.md](../adapter.md), row anonymous `IEslProtocolListener` in ESL `Client`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundClientHandler.java:49`, `:60`

Client: the Netty handler holds the listener as the Target type and forwards each decoded event.

```java
    private final IEslProtocolListener listener;
        // ... (lines 50-59 omitted)
        listener.eventReceived( event );
```

### 2. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/IEslProtocolListener.java:30-38`

Target: the internal protocol-listener interface of the forked ESL library (all 4 operations).

```java
public interface IEslProtocolListener
{
    void authResponseReceived( CommandResponse response );
    
    void eventReceived( EslEvent event );
    
    void disconnected();

    void exceptionCaught(ExceptionEvent e);
```

### 3. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:418`, `:428`, `:452`

Adapter: the anonymous class inside `Client`; `eventReceived` fans out to every registered `IEslEventListener` (an Observer list, not one wrapped object).

```java
    private final IEslProtocolListener protocolListener = new IEslProtocolListener()
        // ... (lines 419-427 omitted)
        public void eventReceived( final EslEvent event )
                // ... (lines 429-451 omitted)
                for ( final IEslEventListener listener : eventListeners ) {
```

### 4. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:460-464`, `:503`

Adapter (translation): conference headers are parsed and the generic event becomes a typed conference callback on each listener.

```java
                                if (event.getEventSubclass().equals("conference::maintenance")) {
                                    Map<String, String> eventHeaders = event.getEventHeaders();
                                    String eventFunc = eventHeaders.get("Event-Calling-Function");
                                    String uniqueId = eventHeaders.get("Caller-Unique-ID");
                                    String confName = eventHeaders.get("Conference-Name");
                                        // ... (lines 465-502 omitted)
                                        listener.conferenceEventJoin(uniqueId, confName, confSize, event);
```

### 5. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:116`

Creation: `Client` passes its anonymous listener to the Netty handler.

```java
        InboundClientHandler handler = new InboundClientHandler( password, protocolListener );
```
