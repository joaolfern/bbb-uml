<!-- audit-findings adapter: diagram of presented row F1 (adapter-OutMessageGatewayImp.puml); general-purpose subagent -->

You are an independent auditor verifying a PlantUML class diagram that illustrates one row of a design-pattern findings table about the BigBlueButton source code. The repository root is /home/joaolfern/dev/joao/bbb-uml (all citation paths are relative to it unless an abbreviation in the diagram header says otherwise). Read access only: do not modify any file.

Read these two files:
- the detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-adapter/SKILL.md
- the diagram: /home/joaolfern/dev/joao/bbb-uml/docs-llm/diagrams/design-patterns/adapter-OutMessageGatewayImp.puml
Do NOT read anything else under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ (no findings files, logs, snippets, prompts, audits, or rendered images).

The row the diagram illustrates (copied verbatim with its header):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Adapter (object adapter; deliberate, project-owned; the adaptee's interface is fixed by the Pekko framework) | `OutMessageGatewayImp` (akka-bbb-apps) | Target `OutMessageGateway` (`send(msg)`, `record(msg)`: "emit a core message"); Adapter `OutMessageGatewayImp`; Adaptee `OutEventBus2`, a Pekko `EventBus` with `LookupClassification` whose interface is `publish(event: BbbOutMessage)` / `subscribe(actor, topic)`; translation: `send(msg)` → `publish(BbbOutMessage(outBbbMsgMsgChannel, msg))`, `record(msg)` → `publish(BbbOutMessage(recordServiceMessageChannel, msg))` (different method name, message wrapped into the bus's topic envelope, channel chosen by the adapter); clients holding the Target type: `OutMsgRouter` (used by the meeting's message handlers), `BigBlueButtonActor`, `GraphqlConnectionsActor`, `LearningDashboardActor`; created in `Boot` with the bus; the bus is also used directly through its own interface by `Boot` (subscribers), so it is adapted, not changed; a test double `OutMsgGWSeq` implements the same Target | Target: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:5`, `:7`, `:9`; adapter: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:14-17` (implements `:16`), adaptee parameter `:15`, translation `:19-21`, `:23-25`; adaptee: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:9` (Pekko `EventBus` imported `:4`), event type `:7`, `:10`, classifier `:11`, `:15`; channels: `akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:32-33`; clients through the Target: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6`, `:8-9`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:39`, `:225`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/GraphqlConnectionsActor.scala:49`, `:100`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/LearningDashboardActor.scala:140`, `:1178`; creation with the adaptee: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27`, `:30`, passed on as the Target `:64`, `:69`, `:93`; adaptee used directly: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:48`, `:80-82`; test double: `akka-bbb-apps/src/test/scala/org/bigbluebutton/core/OutMsgGWSeq.scala:4` | confirmed | yes | adapter-OutMessageGatewayImp.puml |

Your task: check that every element (class, interface, package, attribute, operation, stereotype) and every arrow in the .puml matches the row and the cited code:
- each element and arrow has a `' evidence: path:line` comment directly above it (abbreviations declared in the header comment are allowed);
- the cited code actually shows that element or relationship (open each cited line; check names, signatures, parameter names/types, relationship kind — realization vs association vs dependency, arrow direction, stereotypes like <<interface>>, <<create>>, and the role name "adaptee");
- nothing drawn contradicts or goes beyond the row (e.g. an arrow or operation that the code does not support, or a class depicted with the wrong kind — trait vs class vs abstract class).
Note: in Scala a trait with only abstract methods is legitimately drawn as an interface. Pekko types live in the dependency jars, not the repo; judge them from the import/extends lines in the repo code.

Return exactly one result applied to the diagram, with a short explanation and `path:line` evidence:
- `holds`: every element and arrow is supported by the code and the row.
- `reason-imprecise`: the diagram's structure is right, but some evidence comment or detail (e.g. a line number, a signature detail) does not match the code.
- `verdict-wrong`: something drawn contradicts the code.
- `evidence-invalid`: an evidence comment does not show what the element/arrow claims.
List each element or arrow that fails (with the .puml element name and the correct code location). Keep the final report under 300 words.
