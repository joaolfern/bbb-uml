# Strategy — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Detection skill: [`.claude/skills/detect-strategy/SKILL.md`](../.claude/skills/detect-strategy/SKILL.md).

## Presented Example
**`RecordingService`** (bbb-common-web) — chosen as the presented example on 2026-10-21 (targeted search: one confirmed example to present). Finding row: see `Presented = yes` below. Diagram: [strategy-RecordingService.puml](../diagrams/design-patterns/strategy-RecordingService.puml). Snippet: [snippets/strategy-RecordingService.md](snippets/strategy-RecordingService.md).

The user asked to verify two existing candidates first, `AudioManager` bridges and `RedirectValidator`, and to stop at the first one confirmed. Both came out **probable**, not confirmed (see their rows under Findings), so screening continued and rank 3 `RecordingService` was confirmed. Neither seeded candidate is rejected: each still has a Strategy shape, but each misses one item that `confirmed` requires. `AudioManager` names a concrete strategy in its own behaviour code. `RedirectValidator`'s delegating class takes the strategy as a method parameter, not a field.

### SonarGraph checklist (for the user's manual run)
Status: checklist prepared 2026-10-21; SonarGraph graph of `RecordingService.java` provided by the user and recorded 2026-10-27 (section E).

**A. Elements to locate**

| Role | Element | Source |
|---|---|---|
| Context | `org.bigbluebutton.api.MeetingService` (module bbb-common-web) | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:75`, field `:91` |
| Strategy | `org.bigbluebutton.api.RecordingService` (interface, same package as the Context) | `bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:32` |
| Concrete strategy (wired) | `org.bigbluebutton.api.service.impl.RecordingServiceFileImpl` | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53` |
| Concrete strategy (alternative) | `org.bigbluebutton.api.service.impl.RecordingServiceDbImpl` | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21` |
| Client that chooses (not a Java type) | Spring bean definitions `resources.xml` (module bigbluebutton-web) | `bigbluebutton-web/grails-app/conf/spring/resources.xml:52`, `:56`, `:163` |

**B. Dependencies expected to be PRESENT if the finding is correct**

| # | From → To | Evidence |
|---|---|---|
| B1 | `MeetingService` → `RecordingService` (field, setter parameter, 17 delegating lines) | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:91`, `:1636`, `:833`, `:863`, `:873` |
| B2 | `RecordingServiceFileImpl` → `RecordingService` (implements) | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53` |
| B3 | `RecordingServiceDbImpl` → `RecordingService` (implements) | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21` |

**C. Dependencies expected to be ABSENT**

| # | From → To | Evidence (grep, 2026-10-21) |
|---|---|---|
| C1 | `MeetingService` → `RecordingServiceFileImpl` / `RecordingServiceDbImpl` (the Context never names a concrete strategy) | `grep -c "RecordingServiceFileImpl\|RecordingServiceDbImpl" bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java` → 0 |
| C2 | Any Java/Groovy/Scala type → `RecordingServiceFileImpl` / `RecordingServiceDbImpl` (only the Spring configuration names them) | `grep -rln "RecordingServiceFileImpl\|RecordingServiceDbImpl" --include=*.java --include=*.groovy --include=*.scala --include=*.xml .` from the repo root: only the two classes and `bigbluebutton-web/grails-app/conf/spring/resources.xml` (tests included) |
| C3 | Any type other than `MeetingService` and the two implementations → `RecordingService` | `grep -rlw "RecordingService" --include=*.java --include=*.groovy --include=*.scala --include=*.xml .`: only `MeetingService.java`, `RecordingService.java` and the two implementations |
| C4 | `RecordingService` / implementations → `MeetingService` (no back-dependency) | `RecordingService.java` imports only messages, the `Recording` entity, `UploadedTrack`, `java.*` and Spring Data (`bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:22-30`); `grep -n "MeetingService"` over the interface and both implementations: no match |

**D. Known exceptions — expected in SonarGraph, not divergences**

| # | What SonarGraph will show | Why it does not contradict the finding | Evidence |
|---|---|---|---|
| D1 | No edge from the configuration to `RecordingServiceFileImpl` or `MeetingService` | The point of choice is Spring XML, which a Java dependency model does not parse; it is verified in the source only | `bigbluebutton-web/grails-app/conf/spring/resources.xml:56`, `:163` |
| D2 | `RecordingServiceDbImpl` → `DataStore` | Its storage back end (the presented Singleton), not a pattern participant | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:42` |
| D3 | `RecordingServiceDbImpl` has no incoming dependency at all | Not wired by default: `resources.xml` wires `RecordingServiceFileImpl`; switching the bean class is a documented manual step. Its status does not remove it from the family | `bigbluebutton-web/grails-app/conf/spring/resources.xml:163`; `bbb-recording-imex/README.md:53-54` |
| D4 | Package cycle `org.bigbluebutton.api` ↔ `org.bigbluebutton.api.service.impl` | Caused by the redirect validators, not by `RecordingService`: `MeetingService` and `ParamsProcessorUtil` import concrete validator classes | `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:49`; `bbb-common-web/src/main/java/org/bigbluebutton/api/ParamsProcessorUtil.java:46` |

**E. Results** (user's SonarGraph run, provided 2026-10-27: graph of `RecordingService.java`)

Evidence files: [sonargraph/2026-10-27/patterns/strategy-RecordingService/](../sonargraph/2026-10-27/patterns/strategy-RecordingService/manifest.md): `01-graph-RecordingService.png`.

| # | Observed | Outcome |
|---|---|---|
| B1 | `01`: `MeetingService` (Context) → `RecordingService` | convergent |
| B2, B3 | `01`: `RecordingServiceFileImpl` → `RecordingService`, `RecordingServiceDbImpl` → `RecordingService` (edge kind not shown; implements confirmed in code: `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`) | convergent |
| C3 | `01`: only those 3 files reach `RecordingService` | convergent |
| C4 | `01`, interface side: outgoing edges only to `MakePresentationDownloadableMsg.java` and `TextTracks.scala`; none to `MeetingService`. Implementations' outgoing edges not shown | partially checked (interface side only) |
| D1 | `01`: no edge shows which implementation is wired; the choice is in Spring XML | expected exception (runtime wiring not visible) |
| C1, C2, D2, D3 | no screenshot of `MeetingService`'s outgoing edges or of the implementations' incoming edges | not checked |
| D4 | no package-cycle screenshot | not checked |

**Verdict and confidence unchanged: Strategy, confirmed.**

## Screening Candidates
Targeted search of 2026-10-21. Ranks 1–2 are the candidates the user asked to verify first. Ranks 3–8 come from a structural scan of Java/Scala interfaces and abstract classes with two or more production implementations (most turned out to be message or command types: `StandardMsg`, `IMessage`, `FreeswitchCommand`, …), from earlier findings rows, and from name signals (`*Strategy`, `*Policy`, `*Provider`) across all languages. Ranks 1–3 were verified; rank 3 was confirmed, so ranks 4–8 are unverified and are not findings.

| Rank | Candidate | Why it looks like the pattern | Status |
|---|---|---|---|
| 1 | `AudioManager` bridges (bigbluebutton-html5) | Rejected as State "Strategy, not State" ([state.md](state.md#rejected-candidates)): abstract `BaseAudioBridge` with 3 subclasses, chosen from configuration (`bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9`; `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:387`) | probable (see Findings) |
| 2 | `RedirectValidator` (bbb-common-web) | Pre-rework hypothesis row: interface with 5 validator subclasses (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectValidator.java:3`) | probable (see Findings) |
| 3 | `RecordingService` / `MeetingService` (bbb-common-web, recording) | Interface with 2 production implementations and an interface-typed field in `MeetingService` (`bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:32`; `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:91`) | confirmed (see Findings) |
| 4 | `ManagerConnection` / `ConnectionManager` (bbb-fsesl-client, vendored ESL client; akka-bbb-fsesl) | Interface with 2 implementations, held as a constructor-injected field (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/manager/ManagerConnection.java:6`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/manager/DefaultManagerConnection.java:7`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/manager/internal/ManagerConnectionImpl.java:9`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:50`, `:60-62`) | unverified |
| 5 | screenshare `service.js` `screenShareBridge` (bigbluebutton-html5) | Rejected as State "Strategy, not State" ([state.md](state.md#rejected-candidates)); the two bridges share no supertype and the service branches on the bridge name (`bigbluebutton-html5/imports/ui/components/screenshare/service.js:16`, `:18-35`, `:266`) | unverified |
| 6 | `RedisClientProvider`, `RedisStorageProvider`, `RedisSubscriberProvider` (bbb-common-message) | Name signal; abstract classes (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisClientProvider.scala:8`; `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisStorageProvider.scala:5`; `bbb-common-message/src/main/scala/org/bigbluebutton/common2/redis/RedisSubscriberProvider.scala:17`); probably base classes for inheritance with no Context | unverified |
| 7 | `msgpatch.GetPatchedMessage` (bbb-graphql-middleware) | Facade rejection mentions "strategy selection" (`bbb-graphql-middleware/internal/msgpatch/jsonpatch.go:19`, `:47-85`); probably if/else inside one function | unverified |
| 8 | `FreeswitchCommand` family (akka-bbb-fsesl) | Abstract class with 17 subclasses (`akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/FreeswitchCommand.java:21`); probably Command, not Strategy | unverified |

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Strategy (GoF; deliberate, chosen through Spring DI configuration) | `RecordingService` | Strategy `RecordingService` (interface, 15 operations); concrete strategies `RecordingServiceFileImpl` (filesystem, wired) and `RecordingServiceDbImpl` (database through `DataStore`; not wired by default, 10 of its 15 operations are empty stubs, 5 have their own logic); Context `MeetingService` (field of the interface type, setter, 17 delegating lines; names no concrete strategy); client that chooses: Spring bean definitions (`resources.xml`). Chosen once at startup: the setter has no caller in code, only the Spring `<property>`, so the strategy is fixed for the process lifetime (recorded, not a reject reason). Swapping the bean class is documented as the way to switch back ends. Spring only injects; the interface and family are project-owned, so this is not framework-imposed. | Strategy `bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:32`, `:39`, `:40`, `:42`; concrete `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53`, `:287`, `:206`, `:482` and `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`, `:71`, `:76`, `:168` (stubs e.g. `:46-48`, `:214-216`); Context field `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:91`, delegation `:833`, `:863`, `:873`, setter `:1636-1637`; choice `bigbluebutton-web/grails-app/conf/spring/resources.xml:52`, `:56`, `:163`; switching documented `bbb-recording-imex/README.md:53-54` | confirmed | yes | [strategy-RecordingService.puml](../diagrams/design-patterns/strategy-RecordingService.puml) |
| Strategy (GoF; deliberate) | `BaseAudioBridge` (Context `AudioManager`, bigbluebutton-html5) | Strategy `BaseAudioBridge` (abstract base, `joinAudio`/`exitAudio`); concrete strategies `SFUAudioBridge`, `LiveKitAudioBridge`, `SIPBridge`; Context `AudioManager` (fields `fullAudioBridge`/`listenOnlyBridge`, `bridge` getter, delegation); client `AudioContainer` passes the configured names (`meeting.audioBridge`). Chosen by a `switch` on the configured name inside `AudioManager.loadBridges`, once ("Bridges can only be loaded once"); not replaceable during the session. **Why probable, not confirmed:** the Context also names a concrete strategy in its own behaviour code: `isUsingLiveKit()` tests `bridgeName === 'livekit'`, and `onAudioExit()` skips stopping the input stream when the bridge is LiveKit. The same objects were rejected as State: [state.md](state.md#rejected-candidates), row `AudioManager.bridge`; that row's evidence is reused here. | Strategy `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9`, `:39`, `:43`; concrete `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:73`, `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:53`, `bigbluebutton-html5/imports/api/audio/client/bridge/sip.js:1139`; Context fields `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:436`, `:439`, `:441`, getter `:1227-1229`, delegation `:624`, `:720`, `:731`; choice `:387-442` (`switch` `:396`, `:416`; once `:389`), configuration `bigbluebutton-html5/imports/ui/components/audio/container.jsx:171-174`; concrete name in Context `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:141`, `:886` | probable | no | — |
| Strategy (GoF; deliberate, with a Template Method hook inside the family) | `RedirectValidator` | Strategy `RedirectValidator` (`isRedirectValid`, `validateUrl`); abstract `BaseUrlRedirectValidator` implements both once and exposes the hook `isUrlBypassed`; concrete strategies that change behaviour: `PresRedirectValidator`, `PluginRedirectValidatorService` (override the hook); `CallbackRedirectValidatorService`, `ClientSettingsOverrideUrlValidator`, `SharedNotesRedirectValidatorService` add no behaviour and differ only by Spring-injected configuration. Delegation: `RedirectFollowerService.followRedirectSecure` calls `validateUrl` on whichever validator it is given. Chosen by Spring bean definitions and each client passes its own validator per call. **Why probable, not confirmed:** the delegating class holds no field of the Strategy type; the strategy is a method parameter. The classes that do hold a field type it by the concrete class (`PresentationUrlDownloadService`, `MeetingService`, `PluginUtils`, `CallbackUrlService`, `ParamsProcessorUtil.clientSettingsOverrideUrlValidator`), and `CallbackUrlService` calls `validateUrl` on its concrete-typed field directly. Only `ParamsProcessorUtil.pluginUrlValidator` is typed by the interface, and it only passes the field on. Replaces the pre-rework hypothesis row (no line numbers). | Strategy `bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectValidator.java:3`, `:4`, `:14`; base `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/BaseUrlRedirectValidator.java:21`, `:32`, `:37`, `:93`; hook overrides `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/PresRedirectValidator.java:9`, `:14`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/PluginRedirectValidatorService.java:5`, `:10`; no-behaviour subclasses `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/CallbackRedirectValidatorService.java:10`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/ClientSettingsOverrideUrlValidator.java:11`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/SharedNotesRedirectValidatorService.java:11`; delegation by parameter `bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectFollowerService.java:23`, `:26`, `:36`; concrete-typed fields `bbb-common-web/src/main/java/org/bigbluebutton/presentation/PresentationUrlDownloadService.java:32`, `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:112`, `bbb-common-web/src/main/java/org/bigbluebutton/api/util/PluginUtils.java:52`, `bbb-common-web/src/main/java/org/bigbluebutton/web/services/callback/CallbackUrlService.java:34`, `:189`, `bbb-common-web/src/main/java/org/bigbluebutton/api/ParamsProcessorUtil.java:171`; interface-typed field `bbb-common-web/src/main/java/org/bigbluebutton/api/ParamsProcessorUtil.java:172`, `:512`; choice `bigbluebutton-web/grails-app/conf/spring/resources.xml:46`, `:81`, `:111`, `:118`, `:141`, `:281` | probable | no | — |

## Rejected Candidates

None. The two seeded candidates were classified probable (see Findings), not rejected, and only one screened candidate was verified before the stop.

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
