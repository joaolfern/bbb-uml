# Facade — `RedisStorageService` (finding)

Finding: [facade.md](../facade.md), row `RedisStorageService` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisStorageProvider.scala:11-17`

Client: the akka-apps base class `RedisStorageProvider` creates the facade and starts it; its subclasses call it through `redis`.

```scala
  var redis = new RedisStorageService()
  // ... (lines 12-16 omitted)
  redis.start()
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/RedisRecorderActor.scala:49`

Client: `RedisRecorderActor` (a `RedisStorageProvider`) records an event in one call.

```scala
    redis.recordAndExpire(session, message)
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/ExportAnnotationsActor.scala:44`

Client: `ExportAnnotationsActor` (a `RedisStorageProvider`) stores annotations in one call.

```scala
    redis.storePresentationAnnotations(session, message, messageType)
```

### 4. `bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:453-457`

Client: bbb-web's gateway `BbbWebApiGWApp` uses the facade for caption tokens.

```scala
    redisStorage.generateSingleUseCaptionToken(recordId, caption, expirySeconds)
    // ... (lines 454-456 omitted)
    redisStorage.validateSingleUseCaptionToken(token, meetingId, caption)
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:624-636`

Client: `MeetingService` stores breakout and meeting info through the facade.

```java
        storeService.addBreakoutRoom(parent.getInternalId(), m.getInternalId());
      // ... (lines 625-635 omitted)
      storeService.recordMeetingInfo(m.getInternalId(), metadata);
```

### 6. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:44-54`

Facade: `RedisStorageService` (extends `RedisAwareCommunicator`) hides in `start` the Lettuce `RedisURI`, `RedisClient`, `ClientOptions`, `EventBus` and the `StatefulRedisConnection` setup.

```java
    public void start() {
        // ... (line 45 omitted)
        RedisURI redisUri = RedisURI.Builder.redis(this.host, this.port).withClientName(this.clientName)
                .withPassword(this.password).build();
        // ... (line 48 omitted)
        redisClient = RedisClient.create(redisUri);
        redisClient.setOptions(ClientOptions.builder().autoReconnect(true).build());
        eventBus = redisClient.getResources().eventBus();
        eventBusSubscription = eventBus.get().subscribe(e -> connectionStatusHandler(e, log));
        // ... (line 53 omitted)
        connection = redisClient.connect();
```

### 7. `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/RedisStorageService.java:108-114`

Facade method: `record` turns one call into a Lettuce `RedisCommands` transaction.

```java
    public void record(String meetingId, Map<String, String> event) {
        RedisCommands<String, String> commands = connection.sync();
        Long msgid = commands.incr("global:nextRecordedMsgId");
        commands.multi();
        commands.hmset("recording:" + meetingId + ":" + msgid, event);
        commands.rpush("meeting:" + meetingId + ":" + "recordings", Long.toString(msgid));
        commands.exec();
```
