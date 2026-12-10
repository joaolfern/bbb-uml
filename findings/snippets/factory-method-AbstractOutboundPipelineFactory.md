# Factory Method — `AbstractOutboundPipelineFactory` (finding)

Finding: [factory-method.md](../factory-method.md), row `AbstractOutboundPipelineFactory` (`Presented = no`). Diagram: [factory-method-AbstractOutboundPipelineFactory.puml](../../diagrams/design-patterns/factory-method-AbstractOutboundPipelineFactory.puml). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

Paths are relative to `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/`.

### 1. `AbstractOutboundPipelineFactory.java:31-50`

Creator: `getPipeline` is the client of the factory method and only adds its result to the pipeline; `makeHandler` is the abstract factory method returning the Product.

```java
public abstract class AbstractOutboundPipelineFactory implements ChannelPipelineFactory
{
    public ChannelPipeline getPipeline() throws Exception
    {
        // ... (lines 35-44 omitted)
        pipeline.addLast( "clientHandler", makeHandler() );
        // ... (lines 46-49 omitted)
    protected abstract AbstractOutboundClientHandler makeHandler();
```

### 2. `example/SimpleHangupPipelineFactory.java:26-33`

ConcreteCreator: overrides the factory method and instantiates the ConcreteProduct.

```java
public class SimpleHangupPipelineFactory extends AbstractOutboundPipelineFactory
{

    @Override
    protected AbstractOutboundClientHandler makeHandler()
    {
        return new SimpleHangupOutboundHandler();
    }
```

### 3. `AbstractOutboundClientHandler.java:39`

Product: the abstract type the factory method declares.

```java
public abstract class AbstractOutboundClientHandler extends AbstractEslClientHandler
```

### 4. `example/SimpleHangupOutboundHandler.java:33`

ConcreteProduct: the class the ConcreteCreator returns.

```java
public class SimpleHangupOutboundHandler extends AbstractOutboundClientHandler
```
