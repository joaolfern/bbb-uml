You are auditing one row of a reverse-engineering findings table for the BigBlueButton source code. Work independently and read-only.

Inputs:
- The row (with its table header) is copied verbatim below.
- Detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-chain-of-responsibility/SKILL.md (read it first).
- Repository root: /home/joaolfern/dev/joao/bbb-uml (all citations in the row are relative to it).

Rules:
- Read-only. Do not create, edit or move any file.
- Do not read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ except the detection skill file above (no findings, logs, diagrams, prompts or other skills).

Task:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (pattern classification and confidence) against the detection skill's signals, reject rules and confidence definitions.
3. Check whether the stated reason/description is true for this specific class or chain, not just plausible. Check each specific factual claim (who handles, who passes on, where it stops, assembly order, client call sites).
4. Return exactly one result:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason/description does not match the code (say which part).
   - `verdict-wrong`: the code contradicts the classification (pattern, framework-imposed label, or confidence level).
   - `evidence-invalid`: a citation does not show what the row claims (list each such citation and what it actually shows).
   Give a short explanation (at most ~150 words) and the `path:line` evidence you relied on. Also list any citation with a line offset, even if minor.

Row (Findings table):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Chain of Responsibility (framework-imposed: Express middleware; one project-owned middleware) | Express app in `bbb-shared-notes-server` | `express.json` → `limiter` (`express-rate-limit`; rejects over-limit requests) → `express.raw` (for `/api/documents`) → meeting-id check (project-owned: `next()` when no `meeting-id` header or when it matches; else 403 and stops) → route handlers `documentApi.export` / `documentApi.get` (end of chain) | handlers: `bbb-shared-notes-server/src/express/index.ts:17` (limiter), `:80-82`, `:83-98` (pass `:86`, `:98`; escape `:95`); assembly and order: `:80-83` (`app.use` in sequence), `:105-106` (terminal routes); client: `bbb-shared-notes-server/src/redis/handler.ts:212`, `:218` (HTTP `GET /api/documents/.../export/pdf`) | confirmed (framework-imposed) | no | — |
