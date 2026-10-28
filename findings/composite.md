# Composite — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md). Detection skill: [`.claude/skills/detect-composite/SKILL.md`](../.claude/skills/detect-composite/SKILL.md).

## Presented Example
No findings; presented rejected example: `Frame` (bbb-export-annotations), chosen 2026-10-26.

The targeted search of 2026-10-23 verified all 8 screened candidates and confirmed none; no candidate reached `probable` either. `Frame` is the closest match (rank 1 under Rejected Candidates). It has the Component/Composite shape (`Frame extends Shape`, overrides `draw()`, loops over `children`), but its children are raw annotation JSON, not `Shape` objects, and the loop forwards each child to `overlayAnnotation`, which switches on `annotation.type` instead of calling `draw()` on a Component.

Diagram: [composite-rejected-Frame.puml](../diagrams/design-patterns/composite-rejected-Frame.puml) (updated 2026-10-28: `geoFactory` and its two arrows are omitted with an `' omitted:` comment. It only constructs `Rectangle` (`bbb-export-annotations/shapes/geoFactory.js:29-30`), and the rejection does not depend on it). Also on 2026-10-28, the method-name labels `draw()` and `overlayAnnotation()` were removed. The `«create» [type = frame]` guard stays, and node spacing was widened so that label clears both dashed arrows. Snippet: [snippets/composite-rejected-Frame.md](snippets/composite-rejected-Frame.md).

## Screening Candidates
Targeted search of 2026-10-23. Sources, in order: earlier findings rows (`overlayAnnotation` / `Frame` recursion, rejected as Facade in [facade.md](facade.md#rejected-candidates)); names (`*Composite*`, `*Group*`, `*Node*`, `*Tree*`, `*Container*`; only data classes and DAOs matched); structural scans. The scans looked for (a) Java classes holding a `List`/`Set`/`Collection` of a type they implement or extend, which found none; (b) Scala classes holding a `Seq`/`List`/`Vector`/`Set` of a type they extend, which found only a message enum in `LiveKitMsgs.scala`; (c) JS/TS/Go/Ruby classes that keep a `children`/`items`/`nodes` collection and call a method on each element. Go (bbb-graphql-middleware) declares no interfaces. Modules with no source in this checkout (`*.placeholder.sh`, bbb-livekit, bbb-voice-conference, bbb-libreoffice) were ruled out. All 8 ranks were verified and all were rejected, so no unverified screening candidates remain.

| Rank | Candidate | Why it looks like the pattern | Status |
|---|---|---|---|
| 1 | `Frame` (bbb-export-annotations) | `Shape` subclass with a `children` field, iterated in its own `draw()` (`bbb-export-annotations/shapes/Frame.js:12`, `:21`, `:83-85`) | rejected |
| 2 | tldraw `group` annotations in `overlayAnnotations` (bbb-export-annotations) | Annotation of type `group` whose `children` are rendered one by one (`bbb-export-annotations/workers/process.js:271-276`) | rejected |
| 3 | `MessageDistributor` (bbb-common-web) | Holds `Set<MessageListener>` and forwards each message to every listener (`bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:9`, `:22-26`) | rejected |
| 4 | `MessageDistributor` (bbb-common-message) | Same shape over `Set<MessageHandler>` (`bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageDistributor.java:7`, `:20-24`) | rejected |
| 5 | `BBBLogger` / `LoggerFactory` (bigbluebutton-html5) | Logger fanning out to several streams (`bigbluebutton-html5/imports/startup/client/logger/index.ts:78-80`, `:141-142`) | rejected |
| 6 | whiteboard group shapes (bigbluebutton-html5) | Whiteboard drawings can be grouped (weak signal: domain = shapes) | rejected |
| 7 | `BezierPath` (akka-bbb-apps, vendored JHotDraw) | Name and a collection of path elements (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/jhotdraw/BezierPath.java:38`) | rejected |
| 8 | `AudioManager` device lists (bigbluebutton-html5) | Maps `toJSON()` over a collection (`bigbluebutton-html5/imports/ui/services/audio-manager/index.js:282`) | rejected |

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|

No findings.

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
| `Frame` (bbb-export-annotations) | Composite | Children are not Component-typed: they are raw annotation JSON objects collected by the client, not `Shape` instances. `draw()` forwards through `overlayAnnotation`, which switches on `annotation.type` to pick the overlay function, so groups and leaves are told apart by a type check. `Frame` also does part of the work itself (frame rectangle, label, clip path). The subsystem also depends back on the dispatcher (`Frame` imports `overlayAnnotation`). | Component `bbb-export-annotations/shapes/Shape.js:17`, `draw()` `:579`; leaf `bbb-export-annotations/shapes/Rectangle.js:10`, `:19`; `bbb-export-annotations/shapes/Frame.js:12`, `children` `:21`, `draw()` `:29`, own work `:52`, `:91`, forwarding `:83-85`, back-import `:4`; children are JSON `bbb-export-annotations/workers/process.js:265`; type switch `:194`, `:216`; `new Frame(annotation)` `:165` |
| tldraw `group` annotations (bbb-export-annotations) | Composite | No group class and no shared operation: the client function loops over the group's child ids and renders each child itself inside a type switch. This is the tldraw data model rendered by a dispatcher (data-only tree). | `bbb-export-annotations/workers/process.js:270-276` |
| `MessageDistributor` (bbb-common-web) | Composite | Container type differs from the element type: it holds `Set<MessageListener>` but does not implement `MessageListener`, so distributors cannot nest. A broadcast to listeners (Observer shape), not a part-whole tree. | `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:7`, `:9`, `:22-25`; `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageListener.java:23-24`; listeners `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:49-54` |
| `MessageDistributor` (bbb-common-message) | Composite | Same as the bbb-common-web class: holds `Set<MessageHandler>` but does not implement `MessageHandler`, so it cannot nest. | `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageDistributor.java:5`, `:7`, `:20-23`; `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageHandler.java:21-22` |
| `BBBLogger` / `LoggerFactory` (bigbluebutton-html5) | Composite | Framework-imposed and not part-whole: the stream list lives inside the third-party `browser-bunyan` `Logger`, and a logger is not a stream, so the container type differs from its elements. | `bigbluebutton-html5/imports/startup/client/logger/index.ts:3`, `:72`, `:78-80`, `:141-142` |
| whiteboard group shapes (bigbluebutton-html5) | Composite | Framework-imposed: shape grouping comes from the `@bigbluebutton/tldraw` library; the client code has no group or frame shape class (no `'group'` match under `bigbluebutton-html5/imports`). | `bigbluebutton-html5/package.json:56` |
| `BezierPath` (akka-bbb-apps, vendored JHotDraw) | Composite | Third-party code. Its elements are `BezierPath.Node` control points, not `BezierPath`s (`extends ArrayList<BezierPath.Node>`), so paths cannot nest; it is a data list with no shared operation. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/jhotdraw/BezierPath.java:38`, `:87` |
| `AudioManager` device lists (bigbluebutton-html5) | Composite | Plain aggregation of browser `MediaDeviceInfo` objects from `enumerateDevices()`; `AudioManager` does not share their interface and the `map(toJSON)` only serialises them. | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`, `:282`, `:296`, `:305` |
