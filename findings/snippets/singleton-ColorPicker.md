# Singleton — `ColorPicker` (finding)

Finding: [singleton.md](../singleton.md), row `ColorPicker` (akka-bbb-apps). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/ColorPicker.scala:3-6`

Singleton (language-imposed): a Scala `object` holding the per-meeting colour index in a private `var`.

```scala
object ColorPicker {
  private val colors = List("#7b1fa2", "#6a1b9a", "#4a148c", "#5e35b1", "#512da8", "#4527a0", "#311b92",
    "#3949ab", "#303f9f", "#283593", "#1a237e", "#1976d2", "#1565c0", "#0d47a1", "#0277bd", "#01579b")
  private var meetingCurrIdx: Map[String, Int] = Map()
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/ColorPicker.scala:8-14`, `:16-18`

Access point: `nextColor` and `reset` read and write the shared index (unsynchronized read-modify-write).

```scala
  def nextColor(meetingId: String): String = {
    val currentIdx = meetingCurrIdx.getOrElse(meetingId, 0)

    val color = colors(currentIdx)
    meetingCurrIdx += meetingId -> (currentIdx + 1) % colors.length
    color
  }
  // ... (line 15 omitted)
  def reset(meetingId: String): Unit = {
    meetingCurrIdx -= meetingId
  }
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/users/RegisterUserReqMsgHdlr.scala:63`

Client: picks a colour for a newly registered user (`UserJoinedVoiceConfEvtMsgHdlr` and `VoiceApp`, also drawn, call `nextColor` the same way).

```scala
      msg.body.avatarURL, msg.body.webcamBackgroundURL, ColorPicker.nextColor(liveMeeting.props.meetingProp.intId), msg.body.bot,
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:274`

Client: clears the meeting's index when the meeting is destroyed.

```scala
      ColorPicker.reset(m.props.meetingProp.intId)
```
