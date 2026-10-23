---
name: detect-observer
description: Use when searching the codebase for the observer design pattern.
---

Definition: One object (Subject) keeps a list of other objects (Observers) interested in its changes. Observers register (attach) and unregister (detach) themselves, and whenever the Subject's state changes it notifies every registered observer by calling a common method (update). Each observer then decides what to do. The Subject knows its observers only through the Observer interface (or callback signature), so any code may ask to run when the Subject changes without the Subject knowing it.

Signals:
- the Subject holds a collection of observers (List<Observer>, a Set of listeners, an array of callbacks).
- the Subject has methods to add and remove observers (attach/detach, subscribe/unsubscribe, addListener/removeListener, on/off).
- a notify method loops over the collection calling the same method on each observer, and it is called after the Subject's state changes.
- an Observer interface (or a callback type) with an update-like method, implemented by two or more observers that react differently.
- the observers register themselves, or a client registers them, at runtime.
- weak signal: names like Listener, Observer, Subscriber, Watcher, onChange, notify, emit.

Reject if:
- notification goes through a broker or channel that sits between both sides (event bus, Redis/Kafka channel, message queue), so publishers and subscribers never reference each other. That is the Publish-Subscribe architectural style, not the GoF Observer; record it for the architecture analysis.
- the Subject calls specific, fixed classes directly instead of iterating a registered collection.
- there is only one listener slot that is overwritten (a single callback field), not a collection of observers.
- the mechanism is provided by a framework or library: React state/hooks, Apollo reactive variables or subscriptions, RxJS, DOM addEventListener, Node's EventEmitter used as is, Java GUI listeners. Label it framework-imposed. A project class that implements its own observer list on top of these still counts.

Evidence required (cite file path and line number, e.g. `path/to/File.scala:42`):
- the Subject class and its observer collection field.
- the attach and detach methods (or the project's equivalents).
- the notify method and the line where it iterates the observers.
- where notify is called after a state change.
- the Observer interface or callback type, and at least two observers that implement it.
- where the observers are registered.

Snippet:
- the observer collection field and the attach method.
- the notify loop.
- one observer's update implementation (declaration and the main line).
- one registration call (one line).

Confidence:
- confirmed: collection, attach/detach, notify after a state change, and at least two registered observers are all verified.
- probable: Subject structure verified, but only one observer was found, or detach does not exist.
- hypothesis: names or structure suggest an observer, but the notify loop or registration is not yet verified.