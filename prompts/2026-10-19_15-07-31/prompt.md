<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Add code snippet rules to the method and regenerate the snippets for the presented examples.

## 1. CLAUDE.md — add this section

## Code Snippets
Produce snippets only for presented examples (including presented rejected candidates), in `findings/snippets/<pattern>-<ClassName>.md`.
- Extract code verbatim from the repository with a command (e.g. `sed -n`); never retype or simplify code.
- Organize the snippet in parts, one per participant of the pattern, in the order the request flows. Each part has a heading with `path:line-line` and one line describing its role in the pattern.
- Breadth over depth: show every participant briefly rather than one in detail. Omit logic bodies that do not show the pattern's structure.
- When cutting lines inside a part, mark the gap with a comment like `// ... (lines X-Y omitted)`.
- Keep each part short (about 3-10 lines) and the whole snippet readable on one slide (about 25-30 lines).
- For a rejected candidate, show the code that proves the rejection reason.

## 2. Skills — add a `Snippet:` section after `Evidence required`, with exactly this text

### .claude/skills/detect-facade/SKILL.md
Snippet:
- the client call to the facade (one line).
- the facade method that delegates (only the delegation lines).
- what the facade hides: the subsystem classes it creates or calls (constructor or fields), with gaps marked.

### .claude/skills/detect-state/SKILL.md
Snippet:
- the context field holding the state and the line that delegates to it.
- the state interface method.
- the same method in two concrete states, showing different behavior.
- one transition (where the state field is replaced).

### .claude/skills/detect-chain-of-responsibility/SKILL.md
Snippet:
- the handler method in the handler type.
- the call that passes the request to the next handler.
- where the chain is assembled (list, config, or next field).
- one stop point (a handler that escapes, or the end of the chain).
- the client call to the first handler.

## 3. Regenerate snippets

Following the new rules, generate snippets for the presented examples:
- `BbbWebApiGWApp` (facade)
- `RunningMeeting` (rejected facade): show the private fields, the `actorOf`, and the client using `actorRef`/`outMsgRouter` directly.
- `AudioManager.bridge` (rejected state): show the bridge chosen once from configuration (`loadBridges` switch with complete cases, its single call site, and `container.jsx` passing `meeting.audioBridge`).
- `BaseWorker` (chain of responsibility)

Write them to `findings/snippets/`, link each one from its row in the findings file, and delete `slides/snippets.md`.

## Rules
- Do not change anything else in the skills or CLAUDE.md.
- Show me the CLAUDE.md and skill diffs before saving.
- Run `python3 scripts/check_citations.py` on the findings files afterwards.
</pasted_content id="414d">

