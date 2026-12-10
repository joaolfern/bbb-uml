# Facade — `PresentationPodsApp` (finding, probable)

Finding: [facade.md](../facade.md), row `PresentationPodsApp` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/CreateNewPresentationPodPubMsgHdlr.scala:27`

Client: a message handler creates a pod with one facade call.

```scala
      val resultPod: PresentationPod = PresentationPodsApp.createPresentationPod(msg.header.userId)
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/GetAllPresentationPodsReqMsgHdlr.scala:33`

Client: another handler lists the meeting's pods through the facade.

```scala
      val pods = PresentationPodsApp.getAllPresentationPodsInMeeting(state)
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/PresentationPodsApp.scala:9-13`

Facade: the `PresentationPodsApp` object delegates pod creation to `PresentationPodFactory`.

```scala
object PresentationPodsApp {
  // ... (line 10 omitted)
  def createPresentationPod(creatorId: String): PresentationPod = {
    PresentationPodFactory.create(creatorId)
  }
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/PresentationPodsApp.scala:24-26`

Facade method: `getPresentationPod` reads through the `PresentationPodManager`; the most-used delegation (13 calls).

```scala
  def getPresentationPod(state: MeetingState2x, podId: String): Option[PresentationPod] = {
    state.presentationPodManager.getPod(podId)
  }
```

### 5. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/PresentationPodsApp.scala:19-22`

Facade method (no caller): `removePresentationPod` updates the `PresentationPodManager` and stores it in `MeetingState2x`.

```scala
  def removePresentationPod(state: MeetingState2x, podId: String): MeetingState2x = {
    val podManager = state.presentationPodManager.removePod(podId)
    state.update(podManager)
  }
```

### 6. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/PresentationPodsApp.scala:83-85`

Facade method (no caller): `updatePresentationPod` does the same with `addPod`.

```scala
  def updatePresentationPod(state: MeetingState2x, pod: PresentationPod): MeetingState2x = {
    val podManager = state.presentationPodManager.addPod(pod)
    state.update(podManager)
```

### 7. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/presentationpod/SetCurrentPresentationPubMsgHdlr.scala:59-60`

Bypass: a handler repeats `updatePresentationPod` directly on the manager (one of 14 `addPod` bypasses).

```scala
        val pods = state.presentationPodManager.addPod(updatedPod)
        state.update(pods)
```

### 8. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/PresentationPods.scala:7-203`

Subsystem: `PresentationPodFactory`, `PresentationPod` and `PresentationPodManager`.

```scala
object PresentationPodFactory {
// ... (lines 8-85 omitted)
case class PresentationPod(id: String, currentPresenter: String,
// ... (lines 87-202 omitted)
case class PresentationPodManager(presentationPods: collection.immutable.Map[String, PresentationPod]) {
```

### 9. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/domain/MeetingState2x.scala:12-22`

Subsystem: `MeetingState2x` holds the pod manager and replaces it on `update`.

```scala
    presentationPodManager:  PresentationPodManager,
  // ... (lines 13-21 omitted)
  def update(presPodManager: PresentationPodManager): MeetingState2x = copy(presentationPodManager = presPodManager)
```
