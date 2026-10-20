---
name: detect-singleton
description: Use when searching the codebase for the singleton design pattern.
---

Definition: A class that guarantees only one instance of itself exists in the system and provides a global access point to it (e.g. getInstance()), which creates the instance on first use and returns the same one afterwards.

Signals:
- the class has a private constructor, so only the class itself can create the instance.
- the class stores its single instance in a static field of its own type (self-relationship).
- a static access method (getInstance(), instance()) creates the instance if it does not exist and returns it.
- many classes depend on it (high incoming dependencies), since it works as a shared global.
- language-provided singletons: a Scala `object`, a Java enum with a single constant, or a JS/TS module that exports one instance (`export default new X()`). Label them language-provided.
- weak signal: the class manages a shared resource (connection, logger, configuration, cache) or its name contains Singleton/Instance.

Reject if:
- the constructor is public (or exported) and the class is instantiated in more than one place.
- the class has only static methods and no instance (utility class, not a singleton).
- a language-provided singleton holds no state or shared resource: a Scala `object` or module that only groups helper functions is a utility module, not a Singleton.
- the single instance comes only from a framework's configuration (e.g. a Spring bean with default singleton scope) and the class itself does nothing to enforce it. Label it framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the class declaration.
- the mechanism that enforces a single instance: private constructor, static self-typed field, or the language construct.
- the access method that returns the instance.
- how creation is protected against concurrency (synchronized, eager initialization, enum, or none). Record it; do not reject for it.
- at least two clients that obtain the instance through the access point.
- a search showing no other instantiation (cite the grep command).

Snippet:
- the static field and the constructor (one line each).
- the access method.
- one client call to the access point (one line).

Confidence:
- confirmed: single-instance mechanism, access point and at least two clients verified, and no other instantiation found.
- probable: access point verified, but the constructor is not restricted (single instance only by convention) or only one client was found.
- hypothesis: name or structure suggests a singleton, but the mechanism or usage is not yet verified.