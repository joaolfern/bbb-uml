- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1
- workflow run ID: none (no Workflow tool available in this session; launched as one of 7 parallel background Agent calls)
- milestone: OF7 (Observer search, full)
- dispatched: 2026-12-05_12-49-37

---

You are one of 7 read-only subagents doing a repo-wide search for the GoF **Observer** design pattern in BigBlueButton. Working directory: /home/joaolfern/dev/bbb-uml. Source code is in `bbb-source/` (pinned clone). Do NOT modify any file anywhere; only read and search.

1. Read `.claude/skills/detect-observer/SKILL.md` and apply its definition, signals, reject rules, evidence requirements and confidence levels strictly. Also read `findings/observer.md` to see what is already recorded (do not re-report existing findings rows unless you find evidence that changes them).
2. Find candidates in YOUR SCOPE only (below): observer-collection fields (List/Set/Map/array of listeners, handlers, callbacks, subscribers), add/remove/register/subscribe/on/off methods, notify/emit/fire loops over such collections, Listener/Observer/Subscriber/Watcher interfaces with 2+ implementations. Exclude tests, node_modules and vendored third-party code (but if a candidate is vendored, say so and classify it as third-party).
3. Verify each candidate atomically by reading code: (a) Subject + collection field; (b) attach and detach; (c) notify loop and where it is called after a state change; (d) Observer interface/callback type and at least two observers that react differently; (e) where observers are registered. Apply the reject rules: broker/channel in between (Redis, Pekko event bus, message queue → Pub-Sub, record for architecture), fixed direct calls, a single overwritten callback slot, framework/library mechanism used as is (React hooks, Apollo, RxJS, DOM addEventListener, Node EventEmitter, Pekko/Akka EventStream, Netty, Spring events) → label framework-imposed. A project class implementing its own observer list on top of these still counts. Label each finding deliberate vs framework-imposed vs third-party.
4. Classify the ~5–10 strongest candidates, including rejections. Prefer thorough verification of fewer candidates over superficial coverage.

Every claim needs `path:line` citations with paths relative to `bbb-source/` (e.g. `bigbluebutton-html5/imports/ui/services/storage/observable.ts:9`). Open the lines you cite; do not cite from memory.

Return (markdown):
- **Scope coverage**: what you searched (commands/patterns), which directories, what you ruled out and why.
- **Findings**: one block per candidate: Central class (declaration `path:line`), kind (deliberate / framework-imposed / third-party), Subject + collection field, attach, detach, notify loop, notify call after state change, Observer type, ≥2 concrete observers (each with `path:line` and how they react differently), registration sites, verdict (`confirmed` / `probable` / `hypothesis` / `rejected`) with the reason per the skill's confidence rules. For rejections: one-line reason + the `path:line` proving it.
- **Assigned unverified candidates**: explicit verdict for each one listed in your SCOPE.
- **Open threads**: dependencies leading outside your scope, with `path:line`.

SCOPE (milestone OF7 / subagent G): `bbb-source/record-and-playback` (Ruby processing scripts; project-owned JS only). Hints carried over from the Facade search: `core/lib` `BigBlueButton` module + generators, `core/scripts` workers (Resque jobs), format-specific process/publish scripts; project-owned playback JS (e.g. presentation/playback JS that keeps its own listener arrays). Ignore vendored JS under `**/lib`, `**/video-js`, `**/acornmediaplayer`, popcorn etc. Resque/Redis queues are Pub-Sub/broker, not Observer. "No observer" is an acceptable result with reasons.
No assigned unverified screened candidates.
