<!-- session: ea8c69e1-311c-42e6-9613-ce528d26b304 -->



<pasted_content id="2c28">
Create diagrams/architecture/view-system-pubsub-slide.puml as an alternate, simplified version of view-system-pubsub, for one slide. Make clear it is an alternate version, not a separate finding:
- title: "System communication — simplified view (full diagram: view-system-pubsub)";
- a header comment stating it is derived from view-system-pubsub.puml, which remains the reference diagram, and that every element and arrow comes from it;
- in findings/architecture.md and the log's Diagram Index, list it under view-system-pubsub as "alternate simplified version for slides", not as a new diagram.

Simplification rules: group channels that share the same publisher and subscriber (e.g. the four from-akka-apps-* channels as one element, to-/from-sfu as one, to-/from-voice-conf as one), each grouped element listing its channels in its body; keep every subsystem and every bypass path (HTTP, GraphQL/Hasura, PostgreSQL, exportJobs, the hashes, ESL). Keep the evidence comments from the full diagram.

Also redraw the akka-bbb-apps ↔ akka-bbb-fsesl "duplicate FQN" in view-module-layers as a single relationship, so it does not read as a cycle.

Re-render, open both images, run the linter and citation check, and commit.
</pasted_content id="2c28">

