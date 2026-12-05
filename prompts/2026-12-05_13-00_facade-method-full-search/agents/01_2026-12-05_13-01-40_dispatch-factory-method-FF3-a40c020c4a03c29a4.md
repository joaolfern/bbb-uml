- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1
- workflow run ID: none (no Workflow tool available in this session; launched as one of 7 parallel background Agent calls)
- milestone: FF3 (Factory Method search, full)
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

SCOPE (milestone FF3 / subagent C): `bbb-source/akka-bbb-fsesl` + `bbb-source/bbb-fsesl-client` (FreeSWITCH bridge, Java/Scala). Hints carried over from the Facade search: `FreeswitchApplication`, `ConnectionManager`, `ESLEventListener` (does it create a different event/message object per ESL event type, returned through an abstract type?), `actions/*` (`FreeswitchCommand` hierarchy: who creates the concrete commands, through which type?), `FreeswitchConferenceService`, Scala `VoiceConferenceService`/`RxJsonMsgHdlrActor`, `bbb-fsesl-client` `Client`, `transport/` (e.g. event/message parsing into `EslEvent`/`EslMessage`), `internal/`. Netty pipelines are already classified as framework Chain of Responsibility. `bbb-fsesl-client` is a vendored/forked FreeSWITCH ESL library: classify its structures as third-party.
The existing row `AbstractOutboundPipelineFactory.makeHandler` (GoF form, third-party, dormant) is kept: do not re-verify it.
Assigned unverified screened candidate (give it an explicit verdict):
- rank 5 `InboundPipelineFactory.getPipeline` (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundPipelineFactory.java:34`, `:43`) — Netty `ChannelPipelineFactory`; likely framework-imposed; check whether anything in it is a project/library-own factory method (as `makeHandler` was for outbound).
