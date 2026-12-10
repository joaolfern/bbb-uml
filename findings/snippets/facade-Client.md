# Facade — `Client` (finding, probable)

Finding: [facade.md](../facade.md), row `Client` (bbb-fsesl-client) (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:147-149`

Client: akka-bbb-fsesl's `ConnectionManager` sends an ESL API command with one facade call.

```java
		Client c = manager.getESLClient();
		if (c.canSend()) {
			EslMessage response = c.sendSyncApiCommand(prc.getCommand(),
```

### 2. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/manager/internal/ManagerConnectionImpl.java:22-62`

Client: the library's `ManagerConnectionImpl` creates the facade and connects through it.

```java
        esl_client = new Client();
        // ... (lines 23-61 omitted)
        esl_client.connect(hostname, port, password, timeoutSeconds);
```

### 3. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:54-120`

Facade method: `connect` hides the Netty `ClientBootstrap`, the ESL handler and the pipeline factory.

```java
public class Client
    // ... (lines 55-102 omitted)
    public void connect( String host, int port, String password, int timeoutSeconds ) throws InboundConnectionFailure {
        // ... (lines 104-109 omitted)
        ClientBootstrap bootstrap = new ClientBootstrap(
        // ... (lines 111-115 omitted)
        InboundClientHandler handler = new InboundClientHandler( password, protocolListener );
        bootstrap.setPipelineFactory( new InboundPipelineFactory( handler ) );
        // ... (lines 118-119 omitted)
        ChannelFuture future = bootstrap.connect( new InetSocketAddress( host, port ) );
```

### 4. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:166-182`

Facade method: `sendSyncApiCommand` builds the command line and delegates to the handler.

```java
    public EslMessage sendSyncApiCommand( String command, String arg ) {
        // ... (lines 167-168 omitted)
        InboundClientHandler handler = (InboundClientHandler)channel.getPipeline().getLast();
        // ... (lines 170-181 omitted)
        return handler.sendSyncSingleLineCommand( channel, sb.toString() );
```

### 5. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundClientHandler.java:46`

Subsystem: the inbound ESL handler.

```java
public class InboundClientHandler extends AbstractEslClientHandler
```

### 6. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/AbstractEslClientHandler.java:60`

Subsystem: the Netty upstream handler it extends.

```java
public abstract class AbstractEslClientHandler extends SimpleChannelUpstreamHandler
```

### 7. `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundPipelineFactory.java:34`

Subsystem: the Netty pipeline factory.

```java
public class InboundPipelineFactory implements ChannelPipelineFactory
```
