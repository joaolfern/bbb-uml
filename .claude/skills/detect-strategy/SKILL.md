---
name: detect-strategy
description: Use when searching the codebase for the strategy design pattern.
---

Definition: Used for switching between interchangeable algorithms. Each behavior is extracted into its own class (Concrete Strategy), all sharing one abstract type (Strategy). The class that uses the behavior (Context) stores it in a field of the abstract type and delegates to it, so it never needs to know which concrete behavior it has. The behavior can be chosen by the Context itself or by an external client, once (e.g. from configuration) or changed later during execution, which would not be possible if the behaviors were implemented directly as methods of the Context.

Signals:
- an interface or abstract class with two or more concrete implementations of the same operation, each doing it differently (a family of algorithms).
- a Context class holds a field typed as that abstract type and calls its operation (delegation through polymorphism).
- the concrete strategy is supplied from outside the Context: constructor, setter, configuration or a client; the Context's delegating code never names a concrete strategy.
- strong signal: the strategy can be replaced during execution (a setter or reassignment of the field).
- package-level signal: the strategy hierarchy sits in a package with high abstractness (many interfaces/abstract classes).
- weak signal: concrete strategies are stateless or singletons; names end in Strategy, Behavior, Policy, Algorithm, Bridge, Provider.

Reject if:
- the hierarchy is ordinary inheritance with no Context holding the abstract type (e.g. domain entities, factory products, data classes).
- the Context selects the behavior with if/switch in its own methods instead of delegating to a strategy object.
- the concrete object is replaced as the Context's own state changes, and the objects decide the next one (State, not Strategy).
- there is only one concrete implementation in production code (a test double does not count as a second strategy).
- the Context is a framework class and the strategy is a callback the framework requires (e.g. a supervisor strategy or a framework hook). Label it framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the Strategy type declaration and its operation.
- at least two concrete strategies, with their implementations of the operation.
- the Context's field of the Strategy type.
- the Context's delegating call to the strategy.
- where the concrete strategy is chosen and supplied (client, configuration, constructor or setter).
- whether the strategy can change during execution. Record it; do not reject for it.

Snippet:
- the Context's field and the delegating call.
- the declaration line of two concrete strategies (one line each).
- where the strategy is chosen and supplied.

Confidence:
- confirmed: a family of at least two strategies, the Context's field of the abstract type, delegation and the point of choice are all verified.
- probable: family and delegation verified, but the point of choice was not found, or the Context also names a concrete strategy.
- hypothesis: the hierarchy suggests a strategy, but the Context or delegation is not yet verified.