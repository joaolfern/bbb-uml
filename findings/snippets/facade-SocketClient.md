# Facade — `SocketClient` (finding, hypothesis)

Finding: [facade.md](../facade.md), row `SocketClient` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. No production client exists (the only caller is a test), so no client part is shown.

### 1. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:43-57`

Candidate facade: it owns the Netty `DefaultChannelGroup` and `NioServerSocketChannelFactory`.

```java
public class SocketClient
    // ... (lines 44-46 omitted)
    private final ChannelGroup allChannels = new DefaultChannelGroup( "esl-socket-client" );
        // ... (lines 48-56 omitted)
        this.channelFactory =  new NioServerSocketChannelFactory( 
```

### 2. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:62-70`

Candidate facade method: `start` hides the Netty `ServerBootstrap` setup and bind.

```java
    public void start()
    {
        ServerBootstrap bootstrap = new ServerBootstrap( channelFactory );
        // ... (line 65 omitted)
        bootstrap.setPipelineFactory( pipelineFactory );
        // ... (lines 67-69 omitted)
        Channel serverChannel = bootstrap.bind( new InetSocketAddress( port ) );
```

### 3. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:75-79`

Candidate facade method: `stop` closes the channels and releases the factory.

```java
    public void stop()
    {
        ChannelGroupFuture future = allChannels.close();
        future.awaitUninterruptibly();
        channelFactory.releaseExternalResources();
```
