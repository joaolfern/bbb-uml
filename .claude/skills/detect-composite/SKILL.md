---
name: detect-composite
description: Use when searching the codebase for the composite design pattern.
---

Definition: Represents objects in a tree shape, where groups (composites) can contain single elements (leaves) or other groups. Both implement a common interface (Component), so client code calls the same operation on a single element or on a whole group without telling them apart. A composite does not do the work itself: it forwards the operation to its children and, when needed, combines their results; the leaves do the actual work.

Signals:
- an interface or abstract class (Component) with an operation that both a single-element class (Leaf) and a group class (Composite) implement.
- the Composite holds a collection typed as the Component (List<Component>, children: Seq[Component]), so a group can contain leaves and other groups (recursion).
- the Composite's operation loops over its children calling the same operation, and at most combines the results (sum, merge, concatenation).
- the client calls the operation through the Component type, with no instanceof/type checks to treat groups differently.
- methods to manage children (add, remove, getChildren) on the Composite or the Component.
- weak signal: names like Group, Node, Tree, Container, Menu/MenuItem, Element; domains like menus, folders, shapes, permissions or organization charts.

Reject if:
- the container holds a collection of a different type than itself, so groups cannot nest (plain aggregation, not Composite).
- leaves and groups do not share an interface, or the client must check which one it has before calling the operation.
- the recursive structure only holds data and has no shared operation (e.g. a JSON-like tree of case classes or DTOs).
- the Composite implements the real work itself instead of forwarding to its children.
- the tree is provided by a framework or library: React/JSX component children, the DOM, svg.js groups, a parser's AST nodes. Label it framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the Component type declaration and its shared operation.
- at least one Leaf class implementing the operation.
- the Composite class implementing the operation, and its collection field typed as the Component.
- the line(s) in the Composite's operation that forward to the children.
- the client that calls the operation through the Component type.

Snippet:
- the Composite's children field and the forwarding loop.
- the Leaf's implementation of the operation (declaration and the main line).
- one client call through the Component type (one line).

Confidence:
- confirmed: Component, Leaf, Composite with a Component-typed collection, forwarding and a client using the Component type are all verified.
- probable: structure and forwarding verified, but no client was found, or the client also checks the concrete type somewhere.
- hypothesis: names or a recursive structure suggest a composite, but the shared operation or forwarding is not yet verified.