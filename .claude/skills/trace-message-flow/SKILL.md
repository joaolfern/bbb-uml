---
name: trace-message-flow
description: Use when tracing one user action end to end through BigBlueButton's processes (e.g. sending a chat message) and drawing it as a UML sequence diagram, to show how the subsystems cooperate at runtime. Takes the action as argument, e.g. /trace-message-flow chat message.
---

Definitions:
- Message flow: the ordered chain of messages that one user action causes across processes, from the client that starts it to every process that observes its result.
- Sequence diagram: lifelines are the participants (processes, and the broker or database between them); messages are drawn in time order. Synchronous call: solid line, filled arrowhead (`->`). Asynchronous message (publish, fire-and-forget): solid line, open arrowhead (`->>`). Reply: dashed line (`-->`).
- Lifeline granularity: one lifeline per running process (as in `findings/deployment.md`) plus one per broker channel group or data store the flow passes through. Classes inside a process are not lifelines.

Scope:
- One action per run. Pick an action that crosses the main paths of the architecture (client → GraphQL → actions → Redis pub/sub → akka-apps → database → GraphQL subscription → client). Chat is the default example.
- Stop the trace where the flow leaves the repository (external components) or reaches a process that only stores the result; record the stop point.

Method:
1. Find the entry point in the client: the UI handler that starts the action, and the GraphQL mutation or HTTP call it sends.
2. Follow each hop by its wire name: the mutation name → its action handler (`bbb-graphql-server/metadata/actions.yaml`, `bbb-graphql-actions/src/actions/`) → the message type it publishes and the channel → the akka-apps handler of that message type (`*MsgHdlr`) → what it writes (DAO, database table) and what it publishes back → who subscribes or which GraphQL subscription returns it to the clients.
3. A hop is proven only when both ends are cited: the sender's call and the receiver's handler for the same name (message type, channel, table or mutation). A name match alone between two files is the evidence; call topology alone is not.
4. Record for each hop whether it is synchronous (the sender waits for a reply) or asynchronous.

Reject if:
- a hop cannot be proven on both ends: draw the flow only up to the last proven hop and list the gap as an open thread.

Evidence required (cite file path and line number):
- each message: the sending call and the receiving handler, and the shared name (mutation, message type, channel, table).
- the participants: the process each file belongs to (by its module directory).

Output (`findings/message-flows.md`, one section per action):
- a Hops table: # | From | To | Message (wire name) | Sync/async | Evidence (send) | Evidence (receive).
- a verdict: which architectural paths the action uses (pub/sub, shared database, GraphQL), and where it bypasses the broker.
- gaps and stop points.

Diagram:
- UML sequence diagram `diagrams/architecture/view-flow-<action>.puml` (kebab-case action name). In `diagrams/viewer.json` give it `tab: "scenario"`: the viewer lists scenarios inside the Communication tab, as runtime evidence for the communication verdict, not as a view of their own. Lifelines `participant` for processes, `queue` for the Redis channel, `database` for PostgreSQL, `actor` for the user. Messages labeled with the wire name (mutation, message type or table), never with code. Use `autonumber` so the steps match the Hops table.
- Every lifeline and message has an `' evidence:` comment directly above it (CLAUDE.md, Diagram Output Standard).

Snippet:
- `findings/snippets/view-flow-<action>.md`: one part per hop, in flow order, verbatim (about 3–6 lines each).

Confidence:
- confirmed: every hop is cited on both ends.
- probable: every hop is cited, but one is resolved by configuration or naming convention (e.g. a handler found by its message-type string) rather than a direct reference.
- hypothesis: at least one hop is inferred.
