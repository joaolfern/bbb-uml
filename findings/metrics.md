# Package Metrics (I / A / D) — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Architecture style: [architecture.md](architecture.md).

- **Source:** the user's SonarGraph run on 2026-10-27 (module Core-JVM; roots in [sonargraph/2026-10-27/session.md](../sonargraph/2026-10-27/session.md)). Three screenshots of the package metrics table: [04-metrics-iad-1/2/3.png](../sonargraph/2026-10-27/metrics/manifest.md).
- **Transcription:** [04-metrics-iad.tsv](../sonargraph/2026-10-27/metrics/04-metrics-iad.tsv), 100 rows. That matches the table header "Element [100]". The screenshots overlap by 4 rows (`org.bigbluebutton` … `core.graphql`), and the duplicates were dropped. Every row satisfies D = A + I − 1 to within rounding, so SonarGraph's "Distance" is the **signed** distance. Two names are truncated in the screenshot and kept as shown: `freeswitch.voice.freeswitch.respo...` and `api.messaging.converters.messa...`. They resolve to `...response` (`akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/response/`) and `...messages` (`bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/converters/messages/`).
- **Charts:** two images drawn from the TSV. Zones shaded: pain D ≤ −0.5, uselessness D ≥ 0.5.
  - [05-main-sequence.png](../sonargraph/2026-10-27/metrics/05-main-sequence.png): I against A for all 100 packages, with the line A + I = 1 and both zones. It labels the 6 packages with D ≥ 0.75.
  - [06-main-sequence-zone-of-pain.png](../sonargraph/2026-10-27/metrics/06-main-sequence-zone-of-pain.png): the region I ≤ 0.30, A ≤ 0.12, enlarged. It labels the 24 packages with D ≤ −0.75, including the 11 at I = 0, A = 0.

Package names below drop the prefix `org.bigbluebutton.`; `esl.client` stands for `org.freeswitch.esl.client`.

## Summary statistics

| Statistic | Value | Source |
|---|---|---|
| Median shown in the footer | 0.09: the median of the **Abstractness** column, not of Distance (see below) | SonarGraph footer (user's screenshot) |
| Footer average / std. dev. / min / max | 0.27 / 0.34 / 0.00 / 1.00 (Abstractness column) | SonarGraph footer |
| Median of D (signed) | −0.16 | computed from the TSV |
| Median of \|D\| | 0.475 | computed from the TSV |
| Mean of D / mean of \|D\| | −0.18 / 0.48 | computed from the TSV |
| Median of I / median of A | 0.67 / 0.09 | computed from the TSV |

**The footer describes Abstractness, not Distance.** Recomputing from the 100 rows gives A: mean 0.267, std. dev. 0.337, median 0.09, min 0.00, max 1.00. That is exactly the footer. Distance cannot match: it ranges from −1.00 to 1.00 and its mean is −0.18. So "median 0.09" must not be read as "the typical package lies close to the main sequence". The typical package is 0.475 away from it (median |D|), and the median signed D, −0.16, sits on the concrete side.

The 0.09 median abstractness means more than half the packages are almost entirely concrete. 35 of the 100 have A = 0.

## The three groups

The cut points are D ≥ 0.25, |D| < 0.25 and D ≤ −0.25 (chosen here; SonarGraph shows no thresholds: "Lower/Upper threshold: n/a").

| Group | Count | Members (D) |
|---|---|---|
| 1. Abstract and unstable (D ≥ 0.25) | 25 | 16 of the 19 `core.apps.*` subpackages (timer 0.78, users 0.77, chat 0.73, webcam 0.69, externalvideo 0.67, layout 0.59, polls 0.59, presentationpod 0.57, pads 0.57, breakout 0.57, audiocaptions 0.52, presentation 0.50, groupchats 0.48, whiteboard 0.44, plugin 0.44, screenshare 0.33); `core2.message.handlers` 0.80, `.meeting` 0.88, `.guests` 0.82; `api.pub` 1.00; `api.model.constraint.list` 0.50; `api.model.constraint` 0.28; `esl.client.outbound` 0.47; `esl.client` 0.25; `core2.testdata` 0.33 |
| 2. Near the main sequence (\|D\| < 0.25) | 33 | e.g. `api2` 0.05, `core` −0.17, `api2.bus` −0.20, `web.services` −0.16, `core.apps.voice` 0.24, `core.apps.mediagroups` 0.11, `core.apps.caption` −0.11; 7 sit at (I ≈ 1, A = 0): `web`, `web.controllers`, `common.messages`, `core.util.jhotdraw`, `esl.client.example`, `esl.client.outbound.example`, `endpoint.redis` |
| 3. Concrete and stable (D ≤ −0.25) | 42 | 24 with D ≤ −0.75 (labelled in `06-main-sequence-zone-of-pain.png`), among them 11 at exactly −1.00: `api2.domain`, `api.exception`, `common2.bus`, `freeswitch.voice.freeswitch.response`, `core.util`, `esl.client.internal.debug`, `api.model.entity`, `api.messaging.converters.messages`, `common2.domain`, `core.exceptions`, `web.services.turn`. Others: `common2.msgs` −0.95, `common2.util` −0.92, `core.domain` −0.89, `core.bus` −0.84, `core.api` −0.85, `core.models` −0.74, `common2.redis` −0.50, `api` −0.28 |

Group 2's packages at (1, 0) are pure clients: concrete, with no in-module dependants (e.g. the Grails controllers, the ESL example programs). They lie on the main sequence by construction, so their D = 0 says nothing about design quality.

## Verification against the code

### Group 1: are `core.apps.*` and `core2.message.handlers.*` abstract because of Scala traits?

**Claim:** yes. Their abstractness comes almost entirely from Scala `trait`s, one per message handler, each mixed into a single concrete class. These traits are units of code organisation (implementation mixins), not abstractions that several clients depend on. SonarGraph counts every trait as an abstract type, so these packages land in the zone of uselessness as a **language-idiom artefact**, not because of unused interfaces. **Confidence: confirmed** for the trait counts and the mixing sites cited below. Not checked: how SonarGraph treats a trait that carries method bodies. The A values match the hypothesis "every trait counts as abstract".

Evidence:
- Type counts from the source (`grep` of top-level declarations, akka-bbb-apps): `core.apps.timer` has 8 traits + 1 class, which gives A = 8/9 = 0.89, the observed value. `core.apps.chat` has 5 traits + 1 class: 5/6 = 0.83, observed. `core.apps.users` has 37 traits, 1 class and 2 objects (observed A 0.90). `core2.message.handlers`, `.meeting` and `.guests` contain only traits (7, 3 and 7 files). Their observed A of 1.00 matches.
- Each handler is a trait, e.g. `trait StartTimerReqMsgHdlr extends RightsManagementTrait` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/timer/StartTimerReqMsgHdlr.scala:10`), `trait MuteMeetingCmdMsgHdlr extends RightsManagementTrait` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/message/handlers/MuteMeetingCmdMsgHdlr.scala:10`), `trait EndMeetingSysCmdMsgHdlr` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/message/handlers/meeting/EndMeetingSysCmdMsgHdlr.scala:8`).
- **There are two mixing sites, not only `MeetingActor`:**
  - *Direct mixin into `MeetingActor`.* `class MeetingActor ... extends BaseMeetingActor with SystemConfiguration with GuestsApp with LayoutApp2x with VoiceApp2x with BreakoutApp2x with UsersApp2x` plus 17 individual handler traits, among them the `core2.message.handlers(.meeting)` ones (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:79-104`). `UsersApp2x` and `LayoutApp2x` are themselves traits that aggregate handler traits (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/users/UsersApp2x.scala:5-12`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/layout/LayoutApp2x.scala:6-10`), and so is `GuestsApp`, which aggregates the `core2.message.handlers.guests` traits (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/GuestsApp.scala:6`).
  - *Mixin into a concrete `XxxApp2x` class of the same package, held by `MeetingActor` as a field.* `class TimerApp2x ... extends ActivateTimerReqMsgHdlr with ... with SetTrackReqMsgHdlr` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/timer/TimerApp2x.scala:11-19`), `class ChatApp2x ... extends GetChatHistoryReqMsgHdlr with ...` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/chat/ChatApp2x.scala:5-10`), instantiated in `MeetingActor` (`val chatApp2x = new ChatApp2x`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:138`; `val timerApp2x = new TimerApp2x`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:147`). This route covers most `core.apps.*` packages (timer, chat, webcam, externalvideo, pads, presentation, …).
- Contrast case: `core.apps.caption` has no traits. Its only type is `class CaptionApp2x ... extends RightsManagementTrait` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/caption/CaptionApp2x.scala:11`), and it sits on the concrete side (A 0.00, D −0.11).
- Why I is high (0.67–0.92): each trait depends on the models, message types and bus (outgoing). Each has one dependant, the class that mixes it in, which lives in the same package or in `core.running`. Ce is large and Ca is small. This reading follows from the code above; SonarGraph's Ca/Ce per package were not provided.

The other members of group 1 are abstract for Java reasons, not Scala ones:
- `api.pub` (D 1.00) holds one type, `public interface IPublisherService` (`bbb-common-web/src/main/java/org/bigbluebutton/api/pub/IPublisherService.java:9`).
- `api.model.constraint.list` (D 0.50) and `api.model.constraint` (D 0.28) hold Java annotation types (`@interface`), which count as interfaces: `public @interface NotNullList` (`bbb-common-web/src/main/java/org/bigbluebutton/api/model/constraint/list/NotNullList.java:12`), `public @interface MeetingIDConstraint` (`bbb-common-web/src/main/java/org/bigbluebutton/api/model/constraint/MeetingIDConstraint.java:17`).
- `esl.client` (A 1.00) holds `public interface IEslEventListener` (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/IEslEventListener.java:37`).
- `core2.testdata` holds `trait FakeTestData` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/testdata/FakeTestData.scala:9`) and `object FakeUserGenerator`.

**Labelling (Interaction Rule 3):** splitting `MeetingActor` into one trait per handler is a deliberate design decision, but its effect on A is imposed by the language: Scala traits are the mixin unit, and SonarGraph counts them as abstract. Read the zone-of-uselessness position as a measurement artefact for these 19 packages. The real concern is the other side of the same decision: `MeetingActor` gathers 23 mixins and 16 app fields (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:79-104`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:134-149`), a god-object signal.

### Group 3: are the D ≈ −1 packages domain, message, exception and utility classes?

**Claim:** mostly yes. Of the 11 packages at D = −1.00, 8 hold only domain values, messages, exceptions or utilities. 3 also hold infrastructure classes: an event bus, a TURN service and debug pipeline handlers. Every package at exactly −1.00 has I = 0: none depends on another analysed package. That is consistent with leaf value types. **Confidence: confirmed** (each package opened; examples below).

| Package (D) | Kind | Example |
|---|---|---|
| `api2.domain` (−1.00) | domain (case classes) | `case class CallerId(...)` `bbb-common-web/src/main/scala/org/bigbluebutton/api2/domain/User2.scala:3`; `case class RecMeta(...)` `.../api2/domain/Recording.scala:191` |
| `common2.domain` (−1.00) | domain / value objects | `case class MeetingProp(` `bbb-common-message/src/main/scala/org/bigbluebutton/common2/domain/Meeting2x.scala:11`; `case class PresentationVO(` `.../common2/domain/Presentation.scala:3` |
| `api.model.entity` (−1.00) | domain entities | `public class Recording` `bbb-common-web/src/main/java/org/bigbluebutton/api/model/entity/Recording.java:11` |
| `api.messaging.converters.messages` (−1.00) | messages (DTOs) | `public class EndMeetingMessage` `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/converters/messages/EndMeetingMessage.java:3` |
| `freeswitch.voice.freeswitch.response` (−1.00) | response values + parser | `public class ConferenceMember` `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/response/ConferenceMember.java:26`; `public class XMLResponseConferenceListParser extends DefaultHandler` `.../response/XMLResponseConferenceListParser.java:32` |
| `api.exception` (−1.00) | exceptions | `public class PluginManifestChecksumMismatchException extends Exception` `bbb-common-web/src/main/java/org/bigbluebutton/api/exception/PluginManifestChecksumMismatchException.java:3` |
| `core.exceptions` (−1.00) | exception | `final case class PluginHtml5VersionValidationException` `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/exceptions/PluginHtml5VersionValidationException.scala:3` |
| `core.util` (−1.00) | utilities | `object HtmlUtil` `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/HtmlUtil.scala:3`; `object ColorPicker` `.../core/util/ColorPicker.scala:3` |
| `common2.bus` (−1.00) | **infrastructure** + message envelopes | `case class ReceivedJsonMessage(...)` and `class IncomingJsonMessageBus extends EventBus with LookupClassification` `bbb-common-message/src/main/scala/org/bigbluebutton/common2/bus/IncomingJsonMessageBus.scala:6`, `:9` |
| `web.services.turn` (−1.00) | **service** + values | `public class StunTurnService` `bbb-common-web/src/main/java/org/bigbluebutton/web/services/turn/StunTurnService.java:9`; `public class StunServer` `.../turn/StunServer.java:3` |
| `esl.client.internal.debug` (−1.00) | **infrastructure** (Netty handlers) | `public class ExecutionHandler implements ChannelUpstreamHandler, ChannelDownstreamHandler, ...` `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/debug/ExecutionHandler.java:62` |

The other packages with D ≤ −0.75 follow the same pattern:
- `common2.msgs` (−0.95): the message catalogue, with 1,398 top-level declarations (case classes and objects) and 10 traits across 29 files, so A ≈ 0.01.
- `core.domain` (−0.89): `case class MeetingState2x(` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/domain/MeetingState2x.scala:10`).

`core.models` (−0.74, just below the label threshold) is different. It holds **mutable** state managers such as `class Users2x` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/Users2x.scala:347`), and they are depended on heavily. That makes it a more genuine zone-of-pain case than the value-type packages.

**Interpretation:** a stable, concrete package of immutable values, messages or exceptions is the harmless kind of zone-of-pain occupant (like `java.lang.String`). It rarely needs to change, so its rigidity costs little. The packages worth watching in group 3 are the stable **behavioural** ones:
- `core.models` (mutable state);
- `core.bus` (−0.84) and `common2.bus` (event-bus classes that the actors subscribe to);
- `common2.redis` (−0.50, the Redis pub/sub client, see [architecture.md](architecture.md#verdict)).

If these change, every dependant changes with them, and there is no abstraction to absorb the change.

## Presented-example packages (session checklist §4)

All 9 packages named in [sonargraph-session-2026-10-27.md](sonargraph-session-2026-10-27.md) §4 appear in the table (D / I / A):

| Package | D | I | A | Group |
|---|---|---|---|---|
| `api2` | 0.05 | 0.67 | 0.38 | 2 |
| `api2.bus` | −0.20 | 0.78 | 0.02 | 2 |
| `api` | −0.28 | 0.63 | 0.09 | 3 |
| `api.model.request` | −0.27 | 0.60 | 0.13 | 3 |
| `api.service.impl` | −0.32 | 0.58 | 0.10 | 3 |
| `api.util` | −0.43 | 0.57 | 0.00 | 3 |
| `core` | −0.17 | 0.75 | 0.08 | 2 |
| `core.bus` | −0.84 | 0.10 | 0.06 | 3 |
| `common2.redis` | −0.50 | 0.10 | 0.40 | 3 |

The checklist set no expected values for these, so there is no convergent/divergent outcome, only observed values. Module-level I/A/D is still not provided. ML (56.26, `02-dashboard-structure.png`) and LCOO (`SessionService`) are recorded in the log's Architectural Findings and in the [metrics manifest](../sonargraph/2026-10-27/metrics/manifest.md).

## Caveats

- The Core-JVM module includes the root `akka-bbb-apps/target/scala-2.13/classes` ([session.md](../sonargraph/2026-10-27/session.md)), which holds compiled copies of akka-bbb-apps. The timer and chat A values match the source counts exactly, so the copy does not appear to change A. Whether it inflates Ca/Ce, and therefore I, for akka-bbb-apps packages is not known.
- The table header says "Java packages", but it lists Scala packages too (e.g. every `core.apps.*` package). SonarGraph groups by namespace across languages.
