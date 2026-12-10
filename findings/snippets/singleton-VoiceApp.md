# Singleton — `VoiceApp` (finding)

Finding: [singleton.md](../singleton.md), row `VoiceApp` (akka-bbb-apps). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:22-25`

Singleton (language-imposed): a Scala `object` holding two process-wide registries in `var`s.

```scala
object VoiceApp extends SystemConfiguration {
  // Key is userId
  var toggleListenOnlyTasks: Map[String, Cancellable] = Map()
  var recordingFileSplitters: Map[String, RecordingFileSplitter] = Map()
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceApp.scala:48-54`

Access point: an operation of the object that reads and updates the `recordingFileSplitters` registry.

```scala
  def stopRecordingVoiceConference(liveMeeting: LiveMeeting, outGW: OutMsgRouter): Unit = {
    // stop file splitter
    val voiceconf = liveMeeting.props.voiceProp.voiceConf
    if (recordingFileSplitters.contains(voiceconf)) {
      recordingFileSplitters(voiceconf).stop();
      recordingFileSplitters = recordingFileSplitters - (voiceconf)
    }
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/message/handlers/meeting/DestroyMeetingSysCmdMsgHdlr.scala:32`

Client: calls the operation on the global object when a meeting is destroyed.

```scala
    VoiceApp.stopRecordingVoiceConference(liveMeeting, outGW)
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/voice/VoiceConfRunningEvtMsgHdlr.scala:24`

Client: starts recording through the same object, which adds an entry to the registry. `SetRecordingStatusCmdMsgHdlr`, `HandlerHelpers` and `MeetingActor`, also drawn, call the same registry operations; `MuteUserCmdMsgHdlr`, `UserJoinedVoiceConfEvtMsgHdlr` and `UserLeftVoiceConfEvtMsgHdlr` call operations of the object that do not touch the registries.

```scala
        VoiceApp.startRecordingVoiceConference(liveMeeting, outGW)
```
