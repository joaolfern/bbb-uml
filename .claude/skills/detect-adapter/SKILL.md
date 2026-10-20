---
name: detect-adapter
description: Use when searching the codebase for the adapter design pattern.
---

Definition: A class that lets client code keep using an interface it already depends on (Target), even though the object doing the work has a different, incompatible interface (Adaptee). The Adapter implements or extends Target, holds a reference to the Adaptee, and translates each Target call into Adaptee calls. It is useful to avoid widespread rewrites when the client code or the adaptee cannot be changed.

Signals:
- the class implements or extends a type (Target) while holding a field of an unrelated type (Adaptee), received in its constructor or setter.
- its methods mostly translate: each Target method calls one or more Adaptee methods with a different name, different parameters, or converted data.
- clients refer to it through the Target type, not through the adapter's concrete class.
- the Adaptee cannot or should not be changed: third-party library, generated code, another module, or legacy code still used elsewhere.
- class adapter: the class extends the Adaptee and implements Target, translating calls to its inherited methods instead of a field.
- weak signal: the name contains Adapter, Wrapper or Translator. A name alone is never enough.

Reject if:
- the class only converts data (mapper, converter, serializer, DTO assembler) and implements no Target interface that a client already depends on.
- the class has the same interface as the object it wraps (Decorator or Proxy, not Adapter).
- the class coordinates a set of subsystem classes rather than translating one (Facade, not Adapter).
- every method passes through with the same name and parameters: there is no incompatibility to resolve.
- the class is a framework convenience base class named *Adapter (e.g. empty default methods to override, like Java's MouseAdapter or a UI list adapter). Label it framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the Target type declaration and the client code that depends on it.
- the adapter class declaration, showing it implements or extends Target.
- the Adaptee field (or superclass, for a class adapter) and the Adaptee type declaration.
- at least one method that translates a Target call into an Adaptee call with a different interface.
- where the adapter is created with its Adaptee.

Snippet:
- the client call through the Target type (one line).
- the adapter's constructor or field receiving the Adaptee.
- one translating method (only the translation lines).

Confidence:
- confirmed: Target, Adaptee, translation and a client using the adapter through Target are all verified.
- probable: structure and translation verified, but clients use the adapter's concrete type or no client was found.
- hypothesis: name or structure suggests an adapter, but translation or usage is not yet verified.