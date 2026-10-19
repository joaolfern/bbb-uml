---
name: detect-state
description: Use when searching the codebase for the state design pattern.
---

Definition: implementation so a Class can change its behavior. For this an instance of a behavioral classes is stored. The transitioning logic between these states can be handled by the classes themselves or handled by the context. This allows the client class to call the same method and get results depending on the current state.

Signals:
- several classes implement the same interface or abstract type, one per state.
- a class instance is stored and expected to change during execution.
- client delegates behavior to object, and a transition replaces that object.

Reject if:
- the class' context code implements logic structures for altering current state (ie. behavior is selected with if/switch on an enum or flag instead of being delegated to state objects, meanwhile conditionals that only decide a transition are fine).
- the code is identified as a strategy pattern implementation instead: in Strategy, the context or configuration chooses the object, and it doesn’t switch by itself during the object’s life. In State, the object is swapped internally, as a consequence of what happens to the Context, and the context never chooses it.
- the state handling is provided by a framework (ex: Akka/Pekko `FSM` with `when(...)` / `goto(...)`) instead of designed by the project's own classes. Do not count it as a deliberate State; report it labeled as framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the context class declaration and the field that holds the current state, with its interface type.
- the state interface (or abstract type) declaration and the methods it declares.
- at least two concrete state declarations, and for each one the method that implements the same operation with different behavior. List each state's behavior with line numbers.
- the context methods that delegate to the current state object.
- every place where the state field is reassigned, and who does it (the context or a concrete state). At least one transition must exist.
- at least one client call site that invokes the context without knowing the current state.

Snippet:
- the context field holding the state and the line that delegates to it.
- the state interface method.
- the same method in two concrete states, showing different behavior.
- one transition (where the state field is replaced).

Confidence:
- confirmed: all evidence above verified, with at least two states and at least one transition.
- probable: structure verified, but transitions only partially traced, or only one operation varies by state.
- hypothesis: names and structure suggest State, but delegation or transitions are not yet verified.