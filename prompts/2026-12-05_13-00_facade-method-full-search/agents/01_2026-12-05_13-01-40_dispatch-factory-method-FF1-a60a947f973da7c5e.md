- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1
- workflow run ID: none (no Workflow tool available in this session; launched as one of 7 parallel background Agent calls)
- milestone: FF1 (Factory Method search, full)
- dispatched: 2026-12-05_13-01-40

---

You are one of 7 read-only subagents doing a repo-wide search for the GoF **Factory Method** design pattern in BigBlueButton. Working directory: /home/joaolfern/dev/bbb-uml. Source code is in `bbb-source/` (pinned clone). Do NOT modify any file anywhere; only read and search.

1. Read `.claude/skills/detect-factory-method/SKILL.md` and apply its definition, signals, reject rules, evidence requirements and confidence levels strictly. Also read `findings/factory-method.md` to see what is already recorded (existing findings rows and rejected candidates: do not re-report them unless you find evidence that changes them).
2. Find candidates in YOUR SCOPE only (below). Both forms count: (i) GoF form — an abstract class/trait/interface declares a creation method, subclasses override it, each returning a different concrete product through the abstract type; (ii) parameterized variant — one method whose declared return type is an interface/trait/abstract class and whose body creates one of several concrete subtypes (switch/match/if on an argument). Search signals: methods whose declared return type is a project interface/trait/abstract class and whose body contains `new`/constructor calls of subtypes; `abstract`/`def`-without-body creation hooks overridden in subclasses; `match`/`switch` blocks that each instantiate a different subtype; names with create/make/new/build/Factory (weak signal only). Exclude tests, node_modules and vendored third-party code (but if a candidate is vendored, say so and classify it as third-party).
3. Verify each candidate atomically by reading code: (a) the creator and the factory method declaration with its declared return type; (b) the Product type declaration (is it really abstract: interface/trait/abstract class/sealed trait with 2+ concrete subtypes?); (c) each creation line inside the method; (d) GoF form: the concrete creators and their overrides; (e) at least one client that calls the method and uses only the Product type, and any client that names a concrete product; (f) visibility of the concrete products; grep for other `new <ConcreteProduct>(` sites. Apply the reject rules: returns the concrete type; always the same instance (Singleton accessor) or fixed `case object` instances with no creation; Builder (step-by-step assembly); generated/required by the language or a framework (Scala case class `apply`, companion `apply` that just calls the constructor, Pekko `Props(...)`/`props`, Spring FactoryBean/DI, Netty `ChannelPipelineFactory`, React components/`render`) → label framework-imposed; plain data mapping (parser, deserializer, JSON→case class) with no product hierarchy. Label each finding deliberate vs framework-imposed vs third-party.
4. Classify the ~5–10 strongest candidates, including rejections. Prefer thorough verification of fewer candidates over superficial coverage.

Every claim needs `path:line` citations with paths relative to `bbb-source/` (e.g. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:113`). Open the lines you cite; do not cite from memory.

Return (markdown):
- **Scope coverage**: what you searched (commands/patterns), which directories, what you ruled out and why.
- **Findings**: one block per candidate: Central class + factory method (declaration `path:line`, declared return type), form (GoF / parameterized), kind (deliberate / framework-imposed / third-party), Product type declaration, concrete products (each with its creation line `path:line`), concrete creators + overrides (GoF form), ≥1 client calling the method and using only the Product type (`path:line`), clients that name concrete products, visibility of the concrete products and other `new` sites, verdict (`confirmed` / `probable` / `hypothesis` / `rejected`) with the reason per the skill's confidence rules. For rejections: one-line reason + the `path:line` proving it.
- **Assigned unverified candidates**: explicit verdict for each one listed in your SCOPE.
- **Open threads**: dependencies leading outside your scope, with `path:line`.

SCOPE (milestone FF1 / subagent A): `bbb-source/akka-bbb-apps` + `bbb-source/bbb-common-message` (Scala core, meeting state). Hints carried over from the Facade search: `OutMessageGateway*`, `ApiService`, `core/running`, `core/apps/*`, `core/db`, `core/bus`, `core/pubsub`, `core/graphql`, `endpoint`, `service`, `core/models`; distinguish Scala companion `apply`/case class constructors, Pekko `Props`/actor creation and self-type mixins from deliberate project factory methods. Look in particular at message-building helpers (`*MsgBuilder`, `build*` methods: do they return an abstract type with several concrete messages, or a concrete case class?) and at handlers that choose a concrete implementation by a parameter.
Assigned unverified screened candidates (give each an explicit verdict):
- rank 3 `TrackSource.fromInt` (`bbb-common-message/src/main/scala/org/bigbluebutton/common2/msgs/LiveKitMsgs.scala:24-25`) — returns sealed trait `TrackSource` and picks a subtype by number; check whether the subtypes are `case object`s (fixed instances, no creation) or created.
- rank 4 `NoImageNodeRendererFactory.create` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/util/MarkdownUtil.scala:36-38`) — overrides flexmark's `HtmlNodeRendererFactory.create` returning `NodeRenderer`; probably framework-imposed (library hook).
- rank 6 `GroupChatFactory.create` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/GroupChats.scala:6`, `:8-10`) — declared return type looks concrete.
- rank 7 `PresentationPodFactory.create` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/PresentationPods.scala:7`, `:10`) — declared return type looks concrete.
- rank 8 `PollFactory.createPoll` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/Polls.scala:537`, `:665`) — name signal only.
