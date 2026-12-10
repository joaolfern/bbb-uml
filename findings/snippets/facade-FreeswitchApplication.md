# Facade — `FreeswitchApplication` (finding, probable)

Finding: [facade.md](../facade.md), row `FreeswitchApplication` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/freeswitch/RxJsonMsgDeserializer.scala:7-116`

Client: `RxJsonMsgHdlrActor`, through its self-typed `RxJsonMsgDeserializer` trait, turns each inbound message into one facade call (the only operational client).

```scala
trait RxJsonMsgDeserializer {
  this: RxJsonMsgHdlrActor =>
      // ... (lines 9-115 omitted)
      fsApp.muteUser(m.body.voiceConf, m.body.voiceUserId, m.body.mute)
```

### 2. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/FreeswitchApplication.java:43-52`

Facade: it holds the connection manager and the delayed-command service.

```java
public class FreeswitchApplication implements  IDelayedCommandListener{
  // ... (lines 44-50 omitted)
  private final ConnectionManager manager;
  private DelayedCommandSenderService delayedCommandSenderService;
```

### 3. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/FreeswitchApplication.java:126-129`

Facade method: `muteUser` wraps the request in a `FreeswitchCommand` subclass and queues it.

```java
  public void muteUser(String voiceConfId, String voiceUserId, Boolean mute) {
    MuteUserCommand mpc = new MuteUserCommand(voiceConfId, voiceUserId, mute, USER);
    queueMessage(mpc);
  }
```

### 4. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/FreeswitchApplication.java:188-213`

Facade: the sender thread routes each command by `instanceof` to `ConnectionManager`; `ejectAll` also schedules a follow-up check.

```java
          } else if (command instanceof MuteUserCommand) {
            MuteUserCommand cmd = (MuteUserCommand) command;
            manager.mute(cmd);
          // ... (lines 191-205 omitted)
          } else if (command instanceof EjectAllUsersCommand) {
            EjectAllUsersCommand cmd = (EjectAllUsersCommand) command;
            manager.ejectAll(cmd);
            // ... (lines 209-212 omitted)
            delayedCommandSenderService.handleMessage(command, 5000);
```

### 5. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/MuteUserCommand.java:21`

Subsystem: one of the 17 public `FreeswitchCommand` subclasses.

```java
public class MuteUserCommand extends FreeswitchCommand {
```

### 6. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:42-201`

Subsystem: `ConnectionManager` sends the command to FreeSWITCH over ESL.

```java
public class ConnectionManager {
	// ... (lines 43-200 omitted)
	public void mute(MuteUserCommand mpc) {
```

### 7. `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/DelayedCommandSenderService.java:13-59`

Subsystem: `DelayedCommandSenderService` runs commands after a delay.

```java
public class DelayedCommandSenderService {
  // ... (lines 14-58 omitted)
  public void handleMessage(FreeswitchCommand command, long delayInMillis) {
```
