---
name: detect-chain-of-responsibility
description: Use when searching the codebase for the chain of responsibility design pattern.
---

Definition: an implementation where a request passes through a sequence of handler objects. Each handler either handles the request and stops the chain (escape), or passes it to the next handler (continue). The sender only knows the first handler, not which one will handle the request.

Signals:
- several classes implement the same interface or abstract handler type, with a single handler method.
- a handler holds a reference to the next handler (`next`, successor), or a list of handlers is iterated in order.
- the handler method calls the next one (ex: `next.handle(req)`, `chain.proceed()`, `next()`).
- the chain is assembled in one place (configuration, builder, list of handlers).
- the client calls only the first handler of the chain.

Reject if:
- the "chain" is an if/else or switch inside a single class, with no handler objects.
- every receiver always gets the request with no order and no way to stop it (closer to Observer).
- each wrapper always delegates and only adds behavior, never stopping the request (closer to Decorator).
- the chain is provided by a framework (ex: Netty `ChannelPipeline`, Express middleware) instead of designed by the project's own classes. Do not count it as a deliberate Chain of Responsibility; report it labeled as framework-imposed.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the handler interface (or abstract type) declaration and its handler method.
- at least two concrete handler declarations, and for each one what it does with the request (handle, pass on, or both). List each handler's behavior with line numbers.
- the link between handlers: the `next` field or the handler list.
- the call that passes the request to the next handler.
- where the chain is assembled, and in which order.
- where the chain stops: the handler that escapes, or the end of the chain.
- at least one client call site that sends the request to the first handler.

Snippet:
- the handler method in the handler type.
- the call that passes the request to the next handler.
- where the chain is assembled (list, config, or next field).
- one stop point (a handler that escapes, or the end of the chain).
- the client call to the first handler.

Confidence:
- confirmed: all evidence above verified, with at least two handlers and the pass-along call.
- probable: structure verified, but the chain assembly or the stop point is only partially traced.
- hypothesis: names and structure suggest a chain, but the links or the pass-along call are not yet verified.