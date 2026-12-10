# Observer — `MessageDistributor` (finding, probable)

Finding: [observer.md](../observer.md), row `MessageDistributor` (bbb-common-web). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. Java paths are relative to `bbb-common-web/src/main/java/org/bigbluebutton/`.

### 1. `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:44-45`, `:49-53`

Registration: Spring injects the two concrete observers into the Subject at startup.

```xml
	<bean id="redisMessageDistributor"
		class="org.bigbluebutton.api.messaging.MessageDistributor">
		<!-- ... (lines 46-48 omitted) -->
		<property name="messageListeners">
			<set>
				<ref bean="meetingService" />
				<ref bean="keepAliveService" />
			</set>
```

### 2. `api/messaging/MessageDistributor.java:7`, `:9`, `:11-12`

Subject: the set of `MessageListener`s and its only attach operation, a setter that replaces the whole set (no detach).

```java
public class MessageDistributor {
    // ... (line 8 omitted)
    private Set<MessageListener> listeners;
    // ... (line 10 omitted)
    public void setMessageListeners(Set<MessageListener> listeners) {
        this.listeners = listeners;
```

### 3. `api/messaging/ReceivedMessageHandler.java:39-40`, `:53-54`

Trigger: the worker takes each message received from Redis off its queue and asks the Subject to notify.

```java
                            ReceivedMessage msg = receivedMessages.take();
                            processMessage(msg);
                            // ... (lines 41-52 omitted)
    private void notifyListeners(IMessage message) {
        outGW.notifyListeners(message);
```

### 4. `api/messaging/MessageDistributor.java:22-26`

Notify: every registered listener receives the message.

```java
    public void notifyListeners(IMessage message) {
        for (MessageListener listener : listeners) {
            listener.handle(message);
        }
    }
```

### 5. `api/messaging/MessageListener.java:23-24`

Observer interface: one update operation.

```java
public interface MessageListener {
  void handle(IMessage message);
```

### 6. `api/MeetingService.java:75`, `:1342-1343`; `web/services/KeepAliveService.java:35`, `:157-158`

Concrete observers that react differently: `MeetingService` queues every message, `KeepAliveService` handles only `KeepAliveReply`.

```java
public class MeetingService implements MessageListener {
  // ... (lines 76-1341 omitted)
  public void handle(IMessage message) {
    receivedMessages.add(message);
```

```java
public class KeepAliveService implements MessageListener {
  // ... (lines 36-156 omitted)
  public void handle(IMessage message) {
    if (message instanceof KeepAliveReply) {
```
