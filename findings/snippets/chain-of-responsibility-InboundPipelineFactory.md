# Chain of Responsibility — `InboundPipelineFactory` (finding)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row `InboundPipelineFactory` (`Presented = no`; framework-imposed: Netty 3 `ChannelPipeline`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. Paths are relative to `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/`.

### 1. `inbound/Client.java:116-117`

Client: creates the terminal handler and installs the factory, so every message read from FreeSWITCH enters the pipeline.

```java
        InboundClientHandler handler = new InboundClientHandler( password, protocolListener );
        bootstrap.setPipelineFactory( new InboundPipelineFactory( handler ) );
```

### 2. `inbound/InboundPipelineFactory.java:45-53`

Chain assembly: `addLast` fixes the upstream order decoder → executor → client handler (`StringEncoder` is downstream only).

```java
        ChannelPipeline pipeline = Channels.pipeline(); 
        pipeline.addLast( "encoder", new StringEncoder() );
        pipeline.addLast( "decoder", new EslFrameDecoder( 8192 ) );
        // Add an executor to ensure separate thread for each upstream message from here
        pipeline.addLast( "executor", new ExecutionHandler( 
            new OrderedMemoryAwareThreadPoolExecutor( 16, 1048576, 1048576 ) ) );

        // now the inbound client logic
        pipeline.addLast( "clientHandler", handler );
```

### 3. `transport/message/EslFrameDecoder.java:49-173`

First concrete handler: holds the bytes (`null`) until a frame is complete, then returns the decoded message, which Netty passes on.

```java
public class EslFrameDecoder extends ReplayingDecoder<EslFrameDecoder.State>
    // ... (lines 50-85 omitted)
    protected Object decode( ChannelHandlerContext ctx, Channel channel, ChannelBuffer buffer,
                // ... (lines 87-138 omitted)
                return null;
            // ... (lines 140-172 omitted)
            return decodedMessage;
```

### 4. `internal/debug/ExecutionHandler.java:62`, `:92-94`

Concrete handler (in-repo copy of Netty's class): handler method that always passes on, by queuing the event on a pooled thread.

```java
public class ExecutionHandler implements ChannelUpstreamHandler, ChannelDownstreamHandler, ExternalResourceReleasable {
    // ... (lines 63-91 omitted)
    public void handleUpstream(
            ChannelHandlerContext context, ChannelEvent e) throws Exception {
        executor.execute(new ChannelEventRunnable(context, e));
```

### 5. `internal/debug/ChannelEventRunnable.java:72-76`

Pass-along call: `ctx.sendUpstream(e)` hands the event to the next handler in the pipeline.

```java
    public void run() {
        // ... (lines 73-75 omitted)
            ctx.sendUpstream(e);
```

### 6. `internal/AbstractEslClientHandler.java:60-82`, `inbound/InboundClientHandler.java:46`

Terminal handler: handles the message and never calls `sendUpstream`; end of the chain.

```java
public abstract class AbstractEslClientHandler extends SimpleChannelUpstreamHandler
    // ... (lines 61-70 omitted)
    public void messageReceived( ChannelHandlerContext ctx, MessageEvent e ) throws Exception
            // ... (lines 72-81 omitted)
                handleEslEvent( ctx, eslEvent );
public class InboundClientHandler extends AbstractEslClientHandler
```
