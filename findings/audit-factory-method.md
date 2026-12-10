# Audit — Factory Method findings

Audited file: [factory-method.md](factory-method.md). Detection skill: [`.claude/skills/detect-factory-method/SKILL.md`](../.claude/skills/detect-factory-method/SKILL.md). Procedure: `.claude/skills/audit-findings/SKILL.md`.

## Date and sampling
- Date: 2026-10-21. Seed: `factory-method-2026-10-21`. Audited in a fresh session, not the one that produced `factory-method.md`.
- Rows are numbered from 1 in each table, not counting the header or separator rows. Findings has 1 row. Rejected Candidates has 0 rows. The Screening Candidates table is not a findings table and was not sampled (ranks 2–8 are marked unverified, not findings).
- Always included: Findings row **1** (`ValidationService`). It is the presented row (`Presented = yes`) and the only `confirmed` row. Its diagram [factory-method-ValidationService.puml](../diagrams/design-patterns/factory-method-ValidationService.puml) is also audited.
- Remaining Findings rows: none, so no random draw.
- Rejected Candidates: none, so no random draw. With N = 0 in both sections, `python3 -c "import random; random.seed('factory-method-2026-10-21'); print(sorted(random.sample(range(1, 0+1), 0)))"` prints `[]`.
- Grouped rows: none. F1 has one central class; the 14 concrete products are participants of the same occurrence, not separate candidates.

Audited: F1, F1 diagram.

## Citation check
- `python3 scripts/check_citations.py findings/factory-method.md diagrams/design-patterns/factory-method-ValidationService.puml` reported **0 problem(s)**.
- The script checks only that each file exists and each line is in range. It does not check what the line contains. The independent check opened the cited lines and found that each one shows what the row says.
- The diagram passes `python3 scripts/lint_puml.py diagrams/design-patterns/factory-method-ValidationService.puml` with **0 problem(s)**.

## Independent verification
Each sampled item was given to a fresh `general-purpose` subagent with only three things: the row copied verbatim (with its table header), the path of the detection skill, and read-only access to the repository. The subagents were told not to read anything under `docs-llm/` except the detection skill. The diagram subagent also got the `.puml` path. Dispatch prompts and reports: [`prompts/2026-10-21_09-29_factory-method-audit/agents/`](../prompts/2026-10-21_09-29_factory-method-audit/agents/). The auditor then checked each result by opening at least one location the subagent cited.

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F1 (presented) | `ValidationService` | Findings | holds | The verdict and its reasons are supported by the code. `private Request initializeRequest(...)` returns the interface `Request`. Its `switch` creates one of 14 concrete products, one per `case`, and `GET_MEETINGS, GET_SESSIONS` share `SimpleRequest`. Both abstract products implement `Request`, and the 8/6 split of concrete subclasses matches the row. Each product overrides `populateFromParamsMap` (`GuestWait`'s version has session-service side effects), so this is a polymorphic hierarchy, not a DTO mapper, and the DTO reject rule does not apply. Clients use only the Product type: `validate` holds a `Request` local, `performValidation` is bounded by `R extends Request`, and `ContentTypeValidator` takes a `Request`. `ApiController` passes only an `ApiCall` and imports only `api.service` types from `api` (`:35-37`). The products are `public`, and the row says so: the strong signal is absent. Re-run greps: outside its own package, `model.request` appears only in `ValidationService` and `ContentTypeValidator`. `GUEST_WAIT` and `FEEDBACK` appear only in the enum and the `switch`, so the "unreachable" status is correct. The switch is hand-written, so the creation is not framework-imposed. Minor gap that does not change the result: a literal grep for `new <Product>(` also matches the homonyms `new CreateMeeting(m)` (`MeetingService.java:608`), `new EndMeeting(...)` (`:914`) and `new LearningDashboard(...)` (`OldMeetingMsgHdlrActor.scala:229`). These are classes from `org.bigbluebutton.api.messaging.messages` (`MeetingService.java:48`, `OldMeetingMsgHdlrActor.scala:5`), not the products. The row's "`new <Product>(` only at `ValidationService.java:125-138`" is true for the products, but the row does not name these homonyms. Only checklist item D1 names them. The subagent also reported that the spec citation `:102` should be `:101`. That is wrong: `:101` is the `when:` label, and the `validate(` call is at `:102`. The auditor dropped this point. | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:24`, `:41`, `:46`, `:74`, `:86`, `:113`, `:125-138`, `:142`, `:145`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/Request.java:7`, `:9-12`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/RequestWithChecksum.java:12`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/RequestWithSession.java:8`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/CreateMeeting.java:13`, `:61`, `:138`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/GuestWait.java:56`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/validator/ContentTypeValidator.java:21-22`; `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:35-37`, `:2300`; `bigbluebutton-web/src/test/groovy/org/bigbluebutton/web/controllers/ValidationServiceChecksumSpec.groovy:102`; `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:48`, `:608`, `:914`; `bbb-common-web/src/main/scala/org/bigbluebutton/api2/meeting/OldMeetingMsgHdlrActor.scala:5`, `:229` |
| F1 diagram | `factory-method-ValidationService.puml` | Diagram | holds | Every drawn element and arrow has an evidence comment, and each comment points to code that shows it. The Creator's operations `validate` (`:74`) and private `initializeRequest` (`:113`) match the code in name, visibility and parameters. The `Request` interface and its 4 operations match `:9-12`. Realization arrows from the two abstract products and generalization arrows from all 14 concrete products match their declarations. The 14 «create» arrows match `:125-138`. Creator → `Request` is drawn as a dependency, which is correct: `Request` appears only as a local variable and a return type, never as a field. `ApiController` and `ValidationServiceChecksumSpec` hold a `ValidationService` field, so association arrows are correct. `ContentTypeValidator` → `Request` is a parameter-type dependency, which matches "(Product type only)". All participants and clients in the row are drawn, and there are no partial groups. Minor gaps that do not change the result: (a) the evidence comment above `package "Clients"` is a grep summary rather than a single `path:line`; (b) the diagram has a header comment (lines 9-11) explaining how the relationship kinds were chosen, which is commentary rather than evidence; (c) the `void` return types of the `Request` operations are left out; (d) `Request` is generic (`Request<P ...>`) and the factory method returns the raw type, which the diagram does not show. | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:24`, `:74`, `:86`, `:92`, `:113`, `:125-138`, `:145`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/Request.java:7`, `:9-12`; `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:54`, `:68`, `:2300`; `bigbluebutton-web/src/test/groovy/org/bigbluebutton/web/controllers/ValidationServiceChecksumSpec.groovy:55`, `:66`, `:68`, `:102-103`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/validator/ContentTypeValidator.java:13`, `:21-22` |

Auditor verification (opened by the auditor after each subagent returned):
- F1: `ValidationService.java:24`, `:74`, `:86`, `:113-114`, `:125-138`; `ValidationServiceChecksumSpec.groovy:100-103` with line numbers (`:101` is `when:`, `:102` is the call); `MeetingService.java:48`, `:608`, `:914` and `OldMeetingMsgHdlrActor.scala:5`, `:229` (the homonyms come from the `messaging.messages` wildcard import); the `ApiController.groovy` import list (only `api.service` types from `api`); a grep for `GUEST_WAIT`/`FEEDBACK` in `*.java`/`*.groovy`/`*.scala` outside `docs-llm` (only `ValidationService.java:41`, `:46`, `:133`, `:138`).
- F1 diagram: `Request.java:7-12`; `ValidationServiceChecksumSpec.groovy:66-68`, `:102-103`; the evidence comments in the `.puml` against `ValidationService.java:24`, `:74`, `:113`, `:125-138`; `lint_puml.py` on the diagram (0 problems).

## Summary
**2 audited (1 row + 1 diagram): 2 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows**

No row is `verdict-wrong` or `evidence-invalid`, so no extra audit is recommended. One optional clarification for the user: name the homonyms in F1's `new <Product>(` grep claim, as checklist item D1 already does.

---

# Audit — Factory Method, full-search rows (2026-12-06)

Re-audit after the GoF second pass of 2026-10-21 and the full search of 2026-12-05 (FF1–FF7), with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-factory-method](../.claude/skills/detect-factory-method/SKILL.md). Run by session `db11cea9-0db8-400e-9749-238ba62709b9` (main session claude-opus-5-5, account 1), which did not produce the Factory Method rows. 9 fresh subagents (`general-purpose`, model `opus` requested; actual model claude-opus-5-5 for all 9), each given only its row verbatim, the skill path and read access to `bbb-source/`. Dispatch prompts: [prompts/2026-12-06_15-57_cor-final-week-handoff/agents/](../prompts/2026-12-06_15-57_cor-final-week-handoff/agents/) (`02_2026-12-06_16-46-08_dispatch-audit-factory-method-*`).

## Date and sampling
2026-12-06.
- Always included: Findings row 1 `ValidationService.initializeRequest` (`Presented: yes`, `confirmed`, with its diagram), row 2 `AbstractOutboundPipelineFactory.makeHandler` (`confirmed`), row 3 `createGeoObject` (`confirmed`).
- Remaining Findings rows: 2 (`AudioManager.loadBridges`, `createStreamForTarget`, both `probable`), numbered 1–2; fewer than 3, all taken:
  `python3 -c "import random; random.seed('factory-method-2026-12-06'); print(sorted(random.sample(range(1, 2+1), 2)))"` → `[1, 2]`
- Rejected Candidates: 66 rows, numbered 1–66 in table order:
  `python3 -c "import random; random.seed('factory-method-2026-12-06'); print(sorted(random.sample(range(1, 66+1), 3)))"` → `[8, 44, 60]` (checkbox `Base` → `Checkbox`, `Radio`; `PubSubHandler` and other interface-typed object literals; `DefaultManagerConnection`).
- Grouped: rejected row 44 groups several object literals; `PubSubHandler` (the one named) was audited, and the row is marked `grouped`.

## Citation check
`python3 scripts/check_citations.py findings/factory-method.md diagrams/design-patterns/factory-method-ValidationService.puml` → `0 problem(s)`.

## Independent verification

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F1 | `ValidationService.initializeRequest` | Findings (presented) | holds | Private factory method returning the abstract `Request`; hand-written `switch` with one `new` per product (14 classes for 15 constants); polymorphic `populateFromParamsMap`; clients use only `Request` or `ApiCall`; `GUEST_WAIT`/`FEEDBACK` unused. Caveat: a raw `new <Product>(` grep also matches same-name classes from `api.messaging.messages` (`MeetingService`, `OldMeetingMsgHdlrActor`); the row's claim holds for the `model.request` products. | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:113`, `:124-139`, `:142`; `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:48`, `:608` |
| F1 diagram | `factory-method-ValidationService.puml` | Diagram | holds | Creator dependency on `Request` (no field), realizations of the two abstract products, 16 inheritance lines, 14 «create» (one per `case`), association `ApiController` → `ValidationService` (field), dependency `ContentTypeValidator` → `Request`, test client omitted with a comment. | `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:68`, `:2300`; `bbb-common-web/src/main/java/org/bigbluebutton/api/model/validator/ContentTypeValidator.java:21-22` |
| F2 | `AbstractOutboundPipelineFactory.makeHandler` | Findings | holds | GoF form: abstract creator with abstract factory method returning an abstract product, concrete creator overriding it; `makeHandler` is the ESL library's hook, not Netty's; third-party and dormant (grep re-run: all hits inside bbb-fsesl-client; only the test instantiates the concrete creator). | `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:31`, `:45`, `:50`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupPipelineFactory.java:32` |
| F3 | `createGeoObject` | Findings | holds | JSDoc return type `Geo`, one `case` per product, default `new Geo`; all 17 constructions only in the factory (grep re-run); `overlayGeo` uses only `draw()`; `Poll` built elsewhere. | `bbb-export-annotations/shapes/geoFactory.js:25-28`, `:30-62`; `bbb-export-annotations/workers/process.js:72-75` |
| Remaining 1 | `AudioManager.loadBridges` | Findings | holds | `probable` fits: creation in a `void` initializer, products stored in fields; JS base class with stubs; client branches on `bridgeName === 'livekit'` and feature-checks optional methods. | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:387`, `:436`, `:441`, `:141`, `:1227-1228` |
| Remaining 2 | `createStreamForTarget` | Findings | holds | `probable` fits: no project-owned Product type; the only client annotates concrete types (`ConsoleRawStream`, which the factory never creates, and `ServerLoggerStream`). | `bigbluebutton-html5/imports/startup/client/logger/index.ts:27`, `:42-51`, `:57`, `:65` |
| Rejected 8 | checkbox `Base` → `Checkbox`, `Radio` | Rejected Candidates | holds | Only React's `render` is overridden, returning React elements; framework-imposed; no project Product hierarchy. | `bigbluebutton-html5/imports/ui/components/common/checkbox/base.jsx:23`, `:59-61`; `bigbluebutton-html5/imports/ui/components/common/checkbox/component.jsx:5-6` |
| Rejected 44 (grouped) | `PubSubHandler` | Rejected Candidates | holds | One module-level object literal, nothing creates it through a method, one implementation. | `bbb-shared-notes-server/src/redis/handler.ts:321`, `:326`, `:370` |
| Rejected 60 | `DefaultManagerConnection` | Rejected Candidates | holds | Delegate created in the constructor; no creation method; BBB instantiates the concrete class in `Boot`. | `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/manager/DefaultManagerConnection.java:16`; `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:32` |

Each result was checked in the main session by opening at least one cited location (same-name grep in `MeetingService`, diagram «create» count and the `ApiController` field, the `makeHandler` declaration, the geo-subtype grep, audio-manager `:436`, logger `:51` and `:57`, checkbox `render`, the `PubSubHandler` instance, the `DefaultManagerConnection` constructor and its `Boot` call).

## Summary
9 audited (8 rows + 1 diagram): 9 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 1 grouped row.

Optional wording fix for the user (not applied): in the presented row, describe the `new <Product>(` grep as "excluding the same-name classes in `org.bigbluebutton.api.messaging.messages`".


---

# Audit — Factory Method, diagrams of the confirmed rows (2026-12-09)

Independent audit of the diagram part of the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-factory-method](../.claude/skills/detect-factory-method/SKILL.md). Run by session `363268f5-9067-407c-8938-e6cd0c6efc04` (main session claude-opus-5-5, account 1), which did not draw these diagrams (they were drawn in the session of [handoff 2026-12-09_21-39](../plans/handoffs/2026-12-09_21-39_diagram-every-confirmed-finding.md)). One fresh `general-purpose` subagent per diagram (model `opus` requested; recorded as `opus` in `session.md`), given only an instructions file holding the findings row verbatim, the `.puml` path, the detection-skill path and read access to `bbb-source/` (told not to read findings/, the log, prompts/, plans/ or other diagrams). Dispatch prompts: [../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/](../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/) (`01_2026-12-09_21-50-37_dispatch-audit-<diagram>-<agentId>.md`, each with the instructions file inlined); reports: `01_*_report-<agentId>.md` in the same folder. Each result was checked by the main session by opening at least one cited location.

## Date and sampling
2026-12-09. No random draw: the task covers all 2 diagram(s) added on 2026-12-09 for `confirmed` rows. The rows themselves are not re-audited here (see the earlier sections of this file). Nothing was fixed in this session.

## Citation check
`python3 scripts/check_citations.py findings/factory-method.md diagrams/design-patterns/factory-method-*.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| `AbstractOutboundPipelineFactory` | `factory-method-AbstractOutboundPipelineFactory.puml` | Diagram | holds | Abstract creator with `getPipeline` and `# {abstract} makeHandler() : AbstractOutboundClientHandler`, concrete creator returning `new SimpleHangupOutboundHandler()`, product hierarchy and Creator→Product dependency all match; `SocketClient` correctly omitted as forwarder, test omitted. | `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:31`, `:45`, `:50`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupPipelineFactory.java:30-32` |
| `createGeoObject` | `factory-method-createGeoObject.puml` | Diagram | reason-imprecise | Creator, 17 «create» arrows, 17 generalizations and client `overlayGeo` verified. `Geo` is drawn with `+ draw() : Promise<G>`, but `Geo` does not declare `draw`; it is inherited from `Shape` (`Shape.js:579`). | `bbb-export-annotations/shapes/geoFactory.js:27-63`; `bbb-export-annotations/shapes/Geo.js:9`; `bbb-export-annotations/shapes/Shape.js:579`; `bbb-export-annotations/workers/process.js:72-75` |

## Summary
2 audited (2 diagrams): 1 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows. Both Factory Method verdicts hold.

## Proposed fixes (applied 2026-12-09)
**Applied:** proposed fix applied 2026-12-09 (account 1, session `ea26533b`, claude-opus-5-5): `draw()` removed from `Geo` (inherited from `Shape`).

**Verified 2026-12-09** (account 1, session `58ff6264`, fresh `general-purpose` subagent on opus): the fix matches the code; `Geo` declares no `draw` (`bbb-export-annotations/shapes/Geo.js:9`), it is inherited from `bbb-export-annotations/shapes/Shape.js:579`. 4 correct, 0 evidence-invalid, 0 imprecise. Nothing fixed.

- `factory-method-createGeoObject.puml`: remove `draw()` from `Geo` (it is shown on `Shape` and inherited).

## Snippet audit 2026-12-09
Plan step 6 of [plans/2026-12-09-system-wide-snippets.md](../plans/2026-12-09-system-wide-snippets.md). Auditor: fresh `general-purpose` agent, model opus (requested; the agent reports claude-opus-5-5), account 2, dispatched from main session claude-opus-5-5, which did not produce the snippets; dispatch and report in `prompts/2026-12-09_23-29_system-wide-snippets-steps-0-5/agents/` (`*-a2f135a2fde3139c0*`). The main session reopened `workers/process.js:14-22`, `bridge/base.js:70`, `:84` and `SocketClient.java:51`, `:53`, `:66`.

Checker: `python3 scripts/check_snippets.py` on the 4 files → 0 errors, 0 warnings.

| Snippet | Tier | Verdict | Reason | Evidence |
|---|---|---|---|---|
| [factory-method-AbstractOutboundPipelineFactory.md](snippets/factory-method-AbstractOutboundPipelineFactory.md) | 1 | reason-imprecise | Snippet holds (4 parts = 4 drawn participants). Row called `SocketClient` a client; it only stores the Creator and hands it to Netty (a forwarder, as the diagram's `' omitted:` says); `SocketClientTest` is test code. | `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:51`, `:53`, `:66` |
| [factory-method-AudioManager-loadBridges.md](snippets/factory-method-AudioManager-loadBridges.md) | 2 (probable) | reason-imprecise | Probable holds. Part 6 said all `BaseAudioBridge` operations are stubs; some are shared implementations. | `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:35-60`, `:70`, `:84` |
| [factory-method-createGeoObject.md](snippets/factory-method-createGeoObject.md) | 1 | reason-imprecise | Confirmed holds. "imports only the factory" is wrong: `process.js` imports 8 other shape classes (incl. `Poll extends Geo`), but none of the 16 factory products. Same wording in a diagram evidence comment. | `bbb-export-annotations/workers/process.js:14-22` |
| [factory-method-createStreamForTarget.md](snippets/factory-method-createStreamForTarget.md) | 2 (probable) | holds | No project Product type, client annotation names concrete types; agrees with the triage on `ConsoleRawStream`. | `bigbluebutton-html5/imports/startup/client/logger/index.ts:42-51`, `:57`, `:65` |

Applied: row Participants of `AbstractOutboundPipelineFactory` (forwarder / test code); snippet descriptions of `loadBridges` part 6 and `createGeoObject` part 1; evidence comment in `factory-method-createGeoObject.puml` (comment only, rendering unchanged). No confidence change.

Summary: 4 snippets audited: 1 holds, 3 reason-imprecise, 0 evidence-invalid, 0 verdict-wrong.
