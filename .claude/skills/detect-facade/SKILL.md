---
name: detect-facade
description: Use when searching the codebase for the facade design pattern.
---

Definition: a simple interface over a complex subsystem that orchestrates the calls, so clients don't deal with the inner details. Its purpose is to reduce coupling between the client code and the subsystem.

Signals:
- outgoing dependencies point into one cohesive subsystem (same package/module); incoming dependencies come from clients outside that subsystem.
- its methods consist mostly of calls to subsystem classes, with little conditional logic or computation of their own.
- the subsystem classes do not depend back on the facade.
- most clients outside the subsystem use the facade instead of the inner classes. Direct access by some clients is allowed and does not invalidate the facade.
- Bypass: a client calls a subsystem class for functionality the facade offers. A client using a shared subsystem class for something the facade does not expose is not a bypass.
- strong signal: the subsystem classes have package visibility (or are not exported), so the facade is the only entry point.

Reject if:
- the class implements significant logic itself (conditionals, computations, state management) instead of delegating (God Class, not a facade).
- the class wraps a single class rather than a set of subsystem classes. A facade unifies a set of interfaces in a subsystem; a single-class wrapper does not qualify.
- the outgoing dependencies are spread across unrelated subsystems with no cohesive group behind them.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the facade class declaration.
- the methods it exposes to its clients, showing that they delegate to subsystem classes. Together they must coordinate more than one subsystem class.
- the subsystem classes it coordinates, with their file paths and visibility.
- the client classes outside the subsystem that invoke the facade.

Snippet:
- the client call to the facade (one line).
- the facade method that delegates (only the delegation lines).
- what the facade hides: the subsystem classes it creates or calls (constructor or fields), with gaps marked.

Confidence:
- confirmed: delegation verified and multiple clients outside the subsystem use it.
- probable: delegation verified, but only one client found.
- hypothesis: structure suggests a facade, but delegation or usage is not yet verified.