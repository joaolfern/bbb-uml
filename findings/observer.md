# Observer — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Detection skill: [`.claude/skills/detect-observer/SKILL.md`](../.claude/skills/detect-observer/SKILL.md).

## Presented Example
**`ObservableStorage`** (bigbluebutton-html5) — chosen as the presented example on 2026-10-23 (targeted search: one confirmed example to present). Finding row: see `Presented = yes` below. Diagram: [observer-ObservableStorage.puml](../diagrams/design-patterns/observer-ObservableStorage.puml) (updated 2026-10-28: the method-name labels `setItem()` (twice) and `registerObserver()`/`revokeObserver()` are removed. The `subscribes` and «create» labels and all elements are unchanged). Snippet: [snippets/observer-ObservableStorage.md](snippets/observer-ObservableStorage.md).

Rank 1, `MessageDistributor` (bbb-common-web), was verified first and came out **probable**, not confirmed: it has the observer set, the notify loop and two different observers, but no detach, and its only attach is a setter that Spring calls once with the whole set. Rank 2 `ObservableStorage` was then confirmed, and the search stopped.

The diagram and the snippet use one key, `audioModalIsOpen`, on the in-memory instance: it has two writers and three observers, and each observer reacts differently. The class has 32 `useStorageKey` call sites in 23 files across the client (`grep -rn "useStorageKey(" bigbluebutton-html5/imports`, 2026-10-23, the hook's own file excluded).

### SonarGraph checklist (for the user's manual run)
Status: checklist prepared 2026-10-23; awaiting the user's SonarGraph results. No SonarGraph result has been recorded.

All paths below are relative to `bigbluebutton-html5/imports/ui/`. The participants are TypeScript/JavaScript modules, so SonarGraph's elements are expected to be files (modules), not Java types.

**A. Elements to locate**

| Role | Element | Source |
|---|---|---|
| Subject | `ObservableStorage` class, module `services/storage/observable.ts` | `services/storage/observable.ts:8`, field `:9` |
| Subject instance used here | in-memory instance, module `services/storage/in-memory.ts` | `services/storage/in-memory.ts:35`, `:37` |
| Observer (callback type) | `(value: StorageData) => void`, declared inline in `observable.ts` (no named type) | `services/storage/observable.ts:9`, `:21`, `:30` |
| Concrete observer (registers itself) | `useStorageKey` hook, module `services/storage/hooks.ts` | `services/storage/hooks.ts:21`, callback `:43-45` |
| Observing components | `LKAutoplayModalContainer`, `WakeLockContainer`, `WebcamContainer` | `components/livekit/autoplay-modal/container.tsx:10`; `components/wake-lock/container.jsx:24`; `components/webcam/component.tsx:392` |
| State changers | `AudioContainer`, `AudioModal` | `components/audio/container.jsx:112`; `components/audio/audio-modal/component.jsx:168` |

**B. Dependencies expected to be PRESENT if the finding is correct**

| # | From → To | Evidence |
|---|---|---|
| B1 | `hooks.ts` → `observable.ts` (type `StorageData`; calls `registerObserver`/`revokeObserver` on the instance) | `services/storage/hooks.ts:5`, `:46`, `:48` |
| B2 | `hooks.ts` → `in-memory.ts`, `local.ts`, `session.ts` (selects the instance) | `services/storage/hooks.ts:2-4`, `:22-40` |
| B3 | `in-memory.ts` → `observable.ts` (creates the instance) | `services/storage/in-memory.ts:1`, `:35` |
| B4 | the 3 observing components → `hooks.ts` | `components/livekit/autoplay-modal/container.tsx:6`, `:15`; `components/wake-lock/container.jsx:9`, `:29`; `components/webcam/component.tsx:22`, `:444` |
| B5 | the 2 state changers → `in-memory.ts` (imported as `Session`, calls `setItem`) | `components/audio/container.jsx:3`, `:199`; `components/audio/audio-modal/component.jsx:26`, `:709` |

**C. Dependencies expected to be ABSENT**

| # | From → To | Evidence (grep, 2026-10-23) |
|---|---|---|
| C1 | `observable.ts` → any other project module (the Subject knows its observers only through the callback type) | `grep -n "^import" services/storage/observable.ts`: only `radash` (`services/storage/observable.ts:1`) |
| C2 | the 3 observing components → `observable.ts` or `in-memory.ts` (they register only through the hook) | `grep -n "^import .*storage/"` over the three files: only `hooks` and, in the webcam file, `session` (see D1) |
| C3 | state changers ↔ observing components (writer and observers do not know each other) | `grep -n "^import .*(wake-lock\|webcam\|autoplay-modal)"` over the two audio files: no match; `grep -n "^import .*(audio/container\|audio-modal)"` over the three observer files: no match |
| C4 | Only the storage modules import `observable.ts` | `grep -rln "storage/observable'\|from './observable'"` over `imports/ui`: `local.ts`, `session.ts`, `in-memory.ts`, `index.ts`, `hooks.ts` |

**D. Known exceptions — expected in SonarGraph, not divergences**

| # | What SonarGraph will show | Why it does not contradict the finding | Evidence |
|---|---|---|---|
| D1 | `webcam/component.tsx` → `session.ts` | Another `ObservableStorage` instance, used for other keys; the `audioModalIsOpen` observer goes through the hook | `components/webcam/component.tsx:17`, `:444` |
| D2 | `audio/container.jsx` → `hooks.ts` | `AudioContainer` is also an observer of other keys; it is a writer only for `audioModalIsOpen` | `components/audio/container.jsx:25`, `:129-131` |
| D3 | `hooks.ts` → `react` | React only re-renders the registering component; the observer list and the notify loop are in the project class `ObservableStorage` | `services/storage/hooks.ts:1`, `:41-44` |
| D4 | 20 more component files → `hooks.ts` | Other observers on other keys (32 call sites in 23 files); not drawn because the diagram shows one key | `grep -rn "useStorageKey(" bigbluebutton-html5/imports` |
| D5 | No edge from a state changer to an observer, even though one causes the other to re-render | The notification goes through the callback the hook registered at run time; a static model cannot see it. This is the expected Observer decoupling | `services/storage/observable.ts:78-82`; `services/storage/hooks.ts:43-46` |

**E. Results** — to be filled when the user provides SonarGraph screenshots or numbers (per item: observed value, `convergent` / `divergent`).

SonarGraph session 2026-10-27: not checkable: TypeScript is not in the Core-JVM module; see [sonargraph/2026-10-27/session.md](../sonargraph/2026-10-27/session.md). Screenshots for this example go in `sonargraph/<date>/patterns/observer-<Class>/` ([conventions](../sonargraph/README.md)).

## Screening Candidates
Targeted search of 2026-10-23. Sources, in order: earlier findings rows (`findings/composite.md` rejected both `MessageDistributor`s with "Observer shape"; the log's Open Threads lists the bbb-web inbound path as an "Observer/Mediator candidate"); name signals (`add*/remove*/register*/subscribe*` + `Listener/Observer/Subscriber` method declarations); structure (observer-collection fields and loops over them) in Java, Scala, TS/JS, Go and Ruby, excluding `node_modules`, vendored `public/compatibility` (SIP.js) and tests. Ranks 1–2 were verified; rank 2 was confirmed, so ranks 3–8 are unverified and are not findings.

| Rank | Candidate | Why it looks like the pattern | Status |
|---|---|---|---|
| 1 | `MessageDistributor` (bbb-common-web, messaging) | `Set<MessageListener>` with a `notifyListeners` loop; two listener classes (`bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:9`, `:22-26`) | probable (see Findings) |
| 2 | `ObservableStorage` (bigbluebutton-html5) | Per-key sets of callbacks with `registerObserver`/`revokeObserver`, notified in `setItem` (`bigbluebutton-html5/imports/ui/services/storage/observable.ts:9`, `:21`, `:30`, `:78`) | confirmed (see Findings) |
| 3 | `TimerSingleton` (bigbluebutton-html5) | `Set<TimerListener>`, `subscribe` returns an unsubscribe closure, `updateTimerInfo` stores the timer then calls `notify` (`bigbluebutton-html5/imports/ui/core/singletons/timer.ts:11`, `:17-28`, `:31-34`, `:109-115`); one `subscribe` call site, in `useTimer` (`bigbluebutton-html5/imports/ui/core/hooks/useTimer.ts:35`) | unverified |
| 4 | `Client` (bbb-fsesl-client, vendored ESL library) | `List<IEslEventListener>` with `addEventListener` and loops over it (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:58`, `:87`, `:440`, `:452`, `:567`); third-party code; one production registration (`akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:70`) | unverified |
| 5 | `MessageDistributor` (bbb-common-message) | Same shape over `Set<MessageHandler>` (`bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageDistributor.java:7`, `:20-24`); the package is recorded as unreferenced in the log | unverified |
| 6 | `RedisSubscriberProvider.addListener` (bbb-common-message) | Name signal; registers a Lettuce `RedisPubSubListener` (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:35-36`); probably library-provided Redis pub/sub | unverified |
| 7 | `Webcams.addSubscriber` / `removeSubscriber` (akka-bbb-apps) | Name signal (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/Webcams.scala:43`, `:50`); the subscribers are probably user IDs in a model, not callbacks | unverified |
| 8 | LiveKit bridges `removeRoomObservers` / `removeLiveKitObservers` (bigbluebutton-html5) | Name signal (`bigbluebutton-html5/imports/api/screenshare/client/bridge/livekit.ts:488`; `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:485`); probably listeners on the LiveKit SDK's own emitter | unverified |

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Observer (GoF; deliberate, project-owned; observers register from React hooks) | `ObservableStorage` | Subject `ObservableStorage` (wraps a browser `Storage`; one `Set` of callbacks per key in `observers`); state read by `getItem` (parses the stored JSON); attach `registerObserver`, which also calls the new observer at once with the current value; detach `revokeObserver`; notify: `setItem` writes the value and then calls every callback of that key, and `removeItem` does the same with `null`. Observer: the callback type `(value: StorageData) => void`, declared inline (no named type). Concrete observer: the callback that `useStorageKey` creates (`setValue`), registers when the component mounts and revokes when it unmounts; when the hook's `source` (storage instance) or `key` changes, the effect revokes the old callback and registers a new one. Instances: `in-memory.ts`, `local.ts`, `session.ts` each create one module-level instance. Example key `audioModalIsOpen` (in-memory instance): writers `AudioContainer` (`true`) and `AudioModal` (`false`, on unmount); observers that react differently: `LKAutoplayModalContainer` waits to show the LiveKit autoplay modal, `WakeLockContainer` ends the audio setup when the modals close, `WebcamContainer` hides the camera dock. The class has 32 `useStorageKey` call sites in 23 files. **One observer implementation:** every registration in the repository goes through this one callback (`registerObserver`/`revokeObserver` are called only at `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:46`, `:48`; `grep -rn "registerObserver\|revokeObserver"` over the repo, `node_modules` excluded, 2026-10-23). So each registered observer is a separate instance of the same function, bound to the state of a different component, and the reactions differ in that component, not in the callback body. `confirmed` still fits `detect-observer`: its criterion asks for at least two *registered* observers, and the three registrations on `audioModalIsOpen` are verified. The signal "two or more observers that react differently" is met only through the components, not through different callback implementations. React only re-renders the component: the list and the loop are project code, so this is not framework-imposed. | Subject `bigbluebutton-html5/imports/ui/services/storage/observable.ts:8`, collection `:9`, state read `:51-64`, attach `:21-24` (immediate call `:25-27`), detach `:30-33`, notify after the write `:66`, `:77-82`, also `:85-93`; instances `bigbluebutton-html5/imports/ui/services/storage/in-memory.ts:35`, `bigbluebutton-html5/imports/ui/services/storage/local.ts:3`, `bigbluebutton-html5/imports/ui/services/storage/session.ts:3`; concrete observer and registration `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:21`, `:43-49` (default instance `:33-36`; re-registration on `[source, key]` `:50`); only registration sites, repo-wide `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:46`, `:48`; writers `bigbluebutton-html5/imports/ui/components/audio/container.jsx:3`, `:199` and `bigbluebutton-html5/imports/ui/components/audio/audio-modal/component.jsx:26`, `:704-709`; observers `bigbluebutton-html5/imports/ui/components/livekit/autoplay-modal/container.tsx:15`, `:69-72`, `bigbluebutton-html5/imports/ui/components/wake-lock/container.jsx:29`, `:36-38`, `bigbluebutton-html5/imports/ui/components/webcam/component.tsx:444`, `:446` | confirmed | yes | [observer-ObservableStorage.puml](../diagrams/design-patterns/observer-ObservableStorage.puml) |
| Observer (GoF; deliberate, registration by Spring configuration) | `MessageDistributor` (bbb-common-web) | Subject `MessageDistributor` (`Set<MessageListener>`, `notifyListeners` loop); Observer interface `MessageListener.handle(IMessage)`; concrete observers `MeetingService` and `KeepAliveService`, which react differently (`KeepAliveService` handles only `KeepAliveReply`); registration: the Spring bean `redisMessageDistributor` injects the set `{meetingService, keepAliveService}`; notify is triggered by `ReceivedMessageHandler`, which takes each message received from Redis off its queue and calls `notifyListeners`. **Why probable, not confirmed:** there is no detach, and the only attach is a setter that replaces the whole set, called by Spring at startup. Also, the distributor keeps no state of its own: it relays the messages `ReceivedMessageHandler` receives, which makes it close to an in-process event channel. Earlier rejected as Composite with "Observer shape" ([composite.md](composite.md#rejected-candidates)). | Subject `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:7`, `:9`, attach `:11-13`, notify `:22-26`; Observer `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageListener.java:23-24`; observers `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:75`, `:1342`, `bbb-common-web/src/main/java/org/bigbluebutton/web/services/KeepAliveService.java:35`, `:157-161`; registration `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:44-54`; trigger `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:39-40` (worker `take()`s the next queued message), `:53-54`, `:57-60`, `:67-69`, `bbb-common-web/src/main/scala/org/bigbluebutton/api2/bus/OldMessageReceivedGW.scala:9` | probable | no | — |

## Rejected Candidates

None. Rank 1 was classified probable (see Findings), not rejected, and rank 2 was confirmed, so no other candidate was verified.
