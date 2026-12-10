# Observer — `Client` (finding, probable)

Finding: [observer.md](../observer.md), row `Client` (bbb-fsesl-client). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. Library paths are relative to `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/`.

### 1. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:69-70`

Registration: BBB attaches its one observer to the library client.

```java
		Client c = manager.getESLClient();
		c.addEventListener(eslEventListener);
```

### 2. `inbound/Client.java:54`, `:58`, `:87-89`

Subject: the list of `IEslEventListener`s and the attach operation (there is no detach).

```java
public class Client
    // ... (lines 55-57 omitted)
    private final List<IEslEventListener> eventListeners = new CopyOnWriteArrayList<IEslEventListener>();
    // ... (lines 59-86 omitted)
    public void addEventListener( IEslEventListener listener ) {
        if ( listener != null ) {
            eventListeners.add( listener );
```

### 3. `inbound/InboundClientHandler.java:57-60`

Trigger: the Netty handler relays each event read from the FreeSWITCH socket to the client's protocol listener.

```java
    protected void handleEslEvent( ChannelHandlerContext ctx, EslEvent event )
    {
        log.debug( "Received event: [{}]", event );
        listener.eventReceived( event );
```

### 4. `inbound/Client.java:428`, `:452-453`, `:460`, `:484`, `:547-548`

Notify: the anonymous protocol listener loops over every listener; BBB conference parsing inside the loop picks the update operation.

```java
        public void eventReceived( final EslEvent event )
        // ... (lines 429-451 omitted)
                for ( final IEslEventListener listener : eventListeners ) {
                    eventListenerExecutor.execute( new Runnable() {
                    // ... (lines 454-459 omitted)
                                if (event.getEventSubclass().equals("conference::maintenance")) {
                                    // ... (lines 461-483 omitted)
                                        listener.conferenceEventAction(uniqueId, confName, confSize, eventAction, event);
                                        // ... (lines 485-546 omitted)
                                } else {
                                    listener.eventReceived( event );
```

### 5. `IEslEventListener.java:37`, `:44`

Observer interface (11 more update operations not shown).

```java
public interface IEslEventListener
    // ... (lines 38-43 omitted)
    void eventReceived( EslEvent event );
```

### 6. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:19`, `:242`; `example/EslEventListener.java:18`, `:21`

Concrete observers: BBB's listener (registered above) and the library demo listener (registered only from its own `main`).

```java
public class ESLEventListener implements IEslEventListener {
    // ... (lines 20-241 omitted)
    public void eventReceived(EslEvent event) {
```

```java
public class EslEventListener implements IEslEventListener {
    // ... (lines 19-20 omitted)
    public void eventReceived( EslEvent event )
```
