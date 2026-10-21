---
name: detect-factory-method
description: Use when searching the codebase for the factory method design pattern.
---

Definition: The creation of objects is moved into a method (the factory method) of a creator class, which can be a class that already exists. The method returns the created object through an abstract type (Product), so the client code depends only on that abstraction and not on the concrete classes it receives. New concrete types can then be added without changing the clients.

Signals:
- a method whose return type is an interface or abstract class, and whose body creates a concrete subtype (new, constructor call), often choosing among several.
- the clients call that method and hold the result only through the abstract type; they never name the concrete classes.
- GoF form: an abstract creator declares the factory method and concrete creators override it, each returning a different concrete product.
- strong signal: the concrete products have package visibility (or are not exported), so the factory method is the only way to obtain them.
- weak signal: the method or class name contains create, make, new, build or Factory. A name alone is never enough.

Reject if:
- the method returns the concrete type itself, so clients still depend on the concrete class.
- the method always returns the same instance (Singleton access point, not a factory method).
- the object is assembled step by step through several calls (Builder, not Factory Method).
- the creation method is generated or required by a language or framework: Scala case class apply, Pekko props(...), Spring FactoryBean, dependency-injection containers. Label it framework-imposed.
- the method only maps data into a record (parser, deserializer, DTO mapper) and there is no product hierarchy behind the return type.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the creator class and the factory method declaration, showing its abstract return type.
- the Product type declaration.
- the line(s) inside the factory method that create each concrete product.
- in the GoF form: the concrete creators and their overriding factory methods.
- at least one client that calls the factory method and uses only the Product type.
- the visibility of the concrete product classes.

Snippet:
- the client call to the factory method (one line).
- the factory method (only the creation lines, with the return type visible).
- the Product type declaration (one line).

Confidence:
- confirmed: abstract return type, concrete creation and clients using only the Product type are all verified.
- probable: creation verified, but some clients also name a concrete product, or no client was found.
- hypothesis: name or structure suggests a factory method, but the return type or usage is not yet verified.