# Singleton — `ClientSettings` (finding)

Finding: [singleton.md](../singleton.md), row `ClientSettings` (akka-bbb-apps). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:10-11`, `:14`

Singleton (language-imposed): a Scala `object` with two mutable `var`s, the settings loaded from file and the pristine catalog.

```scala
object ClientSettings extends SystemConfiguration {
  var clientSettingsFromFile: Map[String, Object] = Map("" -> "")
  // ... (lines 12-13 omitted)
  var clientSettingsCatalog: Map[String, Object] = Map.empty
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:20`, `:48`, `:75`

Loader operation: fills the shared state once at boot.

```scala
  def loadClientSettingsFromFile() = {
    // ... (lines 21-47 omitted)
    clientSettingsCatalog = baseSettings
    // ... (lines 49-74 omitted)
    clientSettingsFromFile = common2.util.YamlUtil.mergeImmutableMaps(baseSettings, overrideSettings)
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ClientSettings.scala:90`, `:103`, `:108`

Reader operation: every meeting builds its settings from the shared state.

```scala
  def getClientSettingsWithOverride(clientSettingsOverrideJson: String, meetingId: String = ""): Map[String, Object] = {
          // ... (lines 91-102 omitted)
          YamlUtil.mergeImmutableMaps(clientSettingsFromFile, clientSettingsOverrideAsMap)
    // ... (lines 104-107 omitted)
    } else clientSettingsFromFile
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:73`

Client (loader): `Boot` loads the settings at start-up.

```scala
  ClientSettings.loadClientSettingsFromFile()
```

### 5. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:37`

Client (reader): each `RunningMeeting` reads the shared settings. The other drawn clients `MeetingActor`, `UsersApp`, `HandlerHelpers`, `PluginModel`, `CreateBreakoutRoomsCmdMsgHdlr` and `SendGroupChatMessageMsgHdlr` call the object's stateless lookup helpers on a map they pass in, without touching the shared state.

```scala
  private val clientSettingsBeforePluginValidation: Map[String, Object] = ClientSettings.getClientSettingsWithOverride(props.overrideClientSettings, props.meetingProp.intId)
```
