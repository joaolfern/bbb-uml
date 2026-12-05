- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1
- workflow run ID: none (no Workflow tool available in this session; launched as one of 7 parallel background Agent calls)
- milestone: CF7 (Composite search, full)
- dispatched: 2026-12-05_18-00-07

---

You are one of 7 read-only subagents doing a repo-wide search for the GoF **Composite** design pattern in BigBlueButton. Working directory: /home/joaolfern/dev/bbb-uml. Source code is in `bbb-source/` (pinned clone). Do NOT modify any file anywhere; only read and search.

1. Read `.claude/skills/detect-composite/SKILL.md` and apply its definition, signals, reject rules, evidence requirements and confidence levels strictly. Also read `findings/composite.md`: the targeted search (2026-10-23) rejected 8 candidates; do not re-report them unless you find evidence that changes the verdict (the ones in your scope are listed below).
2. Find candidates in YOUR SCOPE only (below). Search signals: a Component type (interface / trait / abstract class / sealed trait; in JS/TS/Ruby/Go a duck-typed or declared interface) with one operation implemented by both a Leaf and a Composite; a Composite holding a collection typed as the Component itself (`List<Component>`, `Seq[Component]`, `children: Component[]`, `@children` of the same duck type) so groups can nest; the Composite's operation looping over its children calling the same operation (optionally combining results); a client calling through the Component type with no `instanceof`/type switch; child-management methods (`add`/`remove`/`getChildren`); names Group, Node, Tree, Container, Composite, Element, Menu, Section, Folder, Rule, Permission, Condition/Expression, Validator chains of validators, Matcher, Filter (weak signals only). Also check self-recursive case-class/ADT trees (they are only a Composite if there is a shared operation implemented per node type with forwarding, not a pattern-match in one external function). Exclude tests, node_modules and vendored third-party code (if a candidate is vendored, say so and classify it as third-party).
3. Verify each candidate atomically by reading code: (a) the Component type and its shared operation; (b) at least one Leaf implementing the operation; (c) the Composite implementing it, with its collection field typed as the Component; (d) the forwarding line(s) in the Composite's operation; (e) the client calling through the Component type. Apply the reject rules: container holds a different type than itself (plain aggregation / Observer-style broadcast); leaves and groups do not share an interface or the client type-checks; data-only recursive tree (JSON, DTOs, case classes rendered by an external `match`/`switch`); the Composite does the real work itself; the tree is provided by a framework or library (React children, DOM, svg/tldraw groups, parser ASTs, Pekko actor hierarchy, Netty pipeline) → label framework-imposed. Label each finding deliberate vs framework-imposed vs third-party. Distinguish Composite from Decorator (one wrapped component), Chain of Responsibility (successor link) and Observer (listeners of a different type).
4. Classify the ~5–10 strongest candidates, including rejections. Prefer thorough verification of fewer candidates over superficial coverage. "No composite" is an acceptable result with reasons.

Every claim needs `path:line` citations with FULL paths relative to `bbb-source/` (e.g. `bbb-export-annotations/shapes/Frame.js:12`; never a bare file name). Open the lines you cite; do not cite from memory. In grep results, write full paths, not bare `:N`.

Return (markdown):
- **Scope coverage**: what you searched (commands/patterns), which directories, what you ruled out and why.
- **Findings**: one block per candidate: Component (declaration `path:line`, operation), kind (deliberate / framework-imposed / third-party), Leaf(s) (`path:line`), Composite + children field (`path:line`), forwarding line(s) (`path:line`), client through the Component type (`path:line`) and any type checks (`path:line`), verdict (`confirmed` / `probable` / `hypothesis` / `rejected`) with the reason per the skill's confidence rules. For rejections: one-line reason + the `path:line` proving it.
- **Existing rejections in scope**: say for each whether anything changes (usually "unchanged").
- **Open threads**: dependencies leading outside your scope, with `path:line`.

SCOPE (milestone CF7 / subagent G): `bbb-source/record-and-playback` — project-owned Ruby (`core/lib`, `core/scripts`, format-specific `process`/`publish` scripts) and project-owned JS only; ignore vendored JS (`**/lib` third-party, `**/video-js`, `**/acornmediaplayer`). Hints carried over from the Facade search: `core/lib` `BigBlueButton` module + generators, EDL (`edl.rb`, `edl/video.rb`, `edl/audio.rb`: edit decision lists, entries with nested areas/sources), events parsing (Nokogiri XML trees are library-provided), presentation/SVG builders (Builder XML trees are library-provided). No existing rejections in scope.
