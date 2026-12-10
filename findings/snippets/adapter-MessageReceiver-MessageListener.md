# Adapter — `MessageReceiver.MessageListener` (finding, probable)

Finding: [adapter.md](../adapter.md), row `MessageReceiver.MessageListener`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageReceiver.java:15`

Target: the third-party Lettuce `RedisPubSubListener` (only its import is citable).

```java
import io.lettuce.core.pubsub.RedisPubSubListener;
```

### 2. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageReceiver.java:55`, `:58`

Registration: the outer class installs the adapter on the Lettuce connection (Lettuce calls it through the Target, inside the library) and subscribes to one channel.

```java
                            connection.addListener(new MessageListener());
                            // ... (lines 56-57 omitted)
                            RedisFuture<Void> future = async.subscribe(FROM_BBB_APPS_PATTERN);
```

### 3. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageReceiver.java:81-86`

Adapter: the private inner class implements the Target and renames `message(channel, message)` to `handleMessage("", channel, message)`.

```java
    private class MessageListener implements RedisPubSubListener<String, String> {

        @Override
        public void message(String channel, String message) {
            handler.handleMessage("", channel, message);
        }
```

### 4. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageReceiver.java:23`, `:77-79`

Adaptee reference: the outer field, set through a setter rather than the constructor.

```java
    private ReceivedMessageHandler handler;
    // ... (lines 24-76 omitted)
    public void setMessageHandler(ReceivedMessageHandler handler) {
        this.handler = handler;
    }
```

### 5. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/ReceivedMessageHandler.java:11`, `:66-69`

Adaptee: the handler with its own three-argument operation.

```java
public class ReceivedMessageHandler {
    // ... (lines 12-65 omitted)
    public void handleMessage(String pattern, String channel, String message) {
        ReceivedMessage rm = new ReceivedMessage(pattern, channel, message);
        receivedMessages.add(rm);
    }
```
