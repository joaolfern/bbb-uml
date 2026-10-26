---
name: analyze-architecture-style
description: Use when analyzing whether BigBlueButton's subsystems and modules follow the Layers or Publish-Subscribe architectural styles.
---

Definitions:
- Architectural style: a vocabulary of components and connectors, plus constraints on how they can be combined (e.g. no cycles).
- Layers: elements are grouped in a hierarchy where each layer provides services to the layer immediately above and is a client of the layer immediately below. Interactions are restricted to adjacent layers; a lower layer only returns results to the upper one.
- Publish-Subscribe: publishers send messages to a broker (channel), classified by topic; subscribers register interest in topics with the broker and receive only those messages. Publishers and subscribers do not know each other.

Scopes:
- System level: the BigBlueButton subsystems as running processes (bigbluebutton-web/bbb-common-web, akka-bbb-apps, akka-bbb-fsesl, the GraphQL server/middleware/actions, bigbluebutton-html5, record-and-playback) and the infrastructure between them (Redis, the database, FreeSWITCH). Question: how do they communicate?
- Module level: the JVM source roots and their packages, as loaded in SonarGraph's Core-JVM module (bigbluebutton-web controllers/services, bbb-common-web, bbb-common-message, akka-bbb-apps, akka-bbb-fsesl, bbb-fsesl-client, bbb-recording-imex). Question: do their dependencies form layers?

Signals:
- Layers: the elements can be ordered so that every dependency points downward; each element depends only on the level directly below; lower elements never reference upper ones.
- Publish-Subscribe: a broker or channel (Redis pub/sub, a message bus) with named topics; components that publish to a topic and components that subscribe to it; subscription management (subscribe/unsubscribe); no direct reference between a publisher and its subscribers.

Violations:
- Layers:
  - skip call: an element uses a layer below the one directly beneath it (A uses B and C, while B also uses C).
  - upward dependency: a lower element calls or references an upper one, instead of only returning results.
  - a class inherits from a class in a lower layer.
  - cycles between elements (they cannot be ordered into layers).
- Publish-Subscribe:
  - a publisher and a subscriber that reference each other directly, bypassing the broker.
  - a channel used as request/response, where the sender waits for a specific reply.
  - a component that both publishes and subscribes on the same topic (record it; it is allowed, but explain it).

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- System level: for each channel or topic, its name, where it is configured, each publisher's publish call, each subscriber's subscribe call, and the broker client used.
- System level: any direct communication between subsystems that bypasses the broker (HTTP calls, shared database, GraphQL).
- Module level: the dependencies between elements, counted from imports or build files (record the commands), with one example import per dependency.
- Module level: every violation found, with the import or call that causes it.

Output (findings/architecture.md):
- System level: a verdict (does it follow Publish-Subscribe, and where not), and a table: Channel/topic | Broker | Publishers | Subscribers | Evidence.
- System level: a list of communications that bypass the broker.
- Module level: a verdict (layered, mostly layered, or not layered), a layer assignment table (Layer | Elements | Depends on), and a violations table (Type | From → To | Evidence).
- Rejected interpretations, with the reason.

Diagram:
- System level: a component (or deployment) diagram with the subsystems, the broker and its channels, and publish/subscribe dependencies. diagrams/architecture/view-system-pubsub.puml.
- Module level: a package diagram with the elements arranged in layers, dependencies pointing down, and violations drawn as their own dependencies. diagrams/architecture/view-module-layers.puml.
- Follow the Diagram Output Standard in CLAUDE.md.

SonarGraph checklist:
- the expected layer assignment, to compare with SonarGraph's own level split in the Graph View.
- the expected cycles, compared with the cycles SonarGraph already shows (two "Cycle of 2" in the Graph View): which elements form each one and the import that causes it.
- the expected skip calls and upward dependencies.

Confidence:
- confirmed: every dependency or channel in the verdict is backed by cited code, and the counts were produced by recorded commands.
- probable: the verdict is supported, but some dependencies or channels were inferred from names or configuration without a cited call.
- hypothesis: the structure suggests the style, but the dependencies or channels are not yet verified.