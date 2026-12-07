- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1
- workflow run ID: none (launched as parallel background Agent calls)
- milestone: F112 (adapter audit, 2026-12-07)
- dispatched: 2026-12-07_11-38-43

---

Task message sent to the agent (verbatim):

Read and follow the instructions in `/tmp/claude-1000/s/967823838186/scratchpad/ad-audit/instructions-row.md`. Your row file: `/tmp/claude-1000/s/967823838186/scratchpad/ad-audit/F112.md`. Read-only task.

---
Content of the instructions file `/tmp/claude-1000/s/967823838186/scratchpad/ad-audit/instructions-row.md` at dispatch (verbatim):

You are an independent auditor of one row of a design-pattern findings table about the BigBlueButton source code. Working directory: /home/joaolfern/dev/joao/bbb-uml. Source code: `bbb-source/` (every path in the row is relative to it). Read-only: do NOT modify any file. Do not read `findings/`, `REVERSE_ENGINEERING_LOG.md`, `prompts/`, `plans/` or `diagrams/`; judge only from the code, the detection skill and your row file.

Detection skill: `.claude/skills/detect-adapter/SKILL.md` (read it first).
Your row file (path given in your task message) holds the table header, separator and the row, verbatim. Findings columns: `Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram`; Rejected columns: `Candidate | Pattern | Reason | Evidence`. If the task message names one class of a grouped row, audit only that class and say so.

Instructions:
1. Open every cited location and enough surrounding code to judge it (re-run any cited grep). Check the confidence level and any framework-imposed / deliberate label too.
2. Check the claimed verdict (confidence, or rejection) against the skill's signals, reject rules and confidence levels. For a confirmed row, check in particular that a client using the adapter through the Target type (not the concrete adapter class) exists and is cited. For a rejected row, check in particular that the candidate does NOT have a Target its clients depend on, an Adaptee object it holds, and operations that translate Target calls into Adaptee calls.
3. Check whether the stated reason is true for this specific class, not just plausible.
4. Return exactly one result, with full `path:line` evidence relative to `bbb-source/`:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the row claims.
Format: first line `RESULT: <one of the four>`, then the explanation (at most ~12 lines), then an `Evidence:` list.

---
Content of the row file `/tmp/claude-1000/s/967823838186/scratchpad/ad-audit/F112.md` at dispatch (verbatim):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Adapter (object adapter; framework-imposed: Hocuspocus `Database` extension hooks; full search 2026-12-06, AF6) | `postgresqlDB` (bbb-shared-notes-server) | Target the `{fetch, store}` configuration of `@hocuspocus/extension-database` (third-party, not in the repository); Adapter the object literal passed to `new Database({...})`; Adaptee `pg` `Pool` (module-level, captured by closure); translation: `fetch({documentName})` → `pool.query('SELECT content …', [documentName])` → `rows[0]?.content`, `store({documentName, state})` → upsert `pool.query(...)`; client: the third-party `Database` extension, handed to Hocuspocus | adapter + translation: `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:1`, `:12-26` (`:13-18`, `:20-25`); adaptee: `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:8-10`; libraries: `bbb-shared-notes-server/package.json:38`, `:49`; registration: `bbb-shared-notes-server/src/hocuspocus/index.ts:11-14` | probable (the client calling through the Target and the Target declaration are third-party, not citable) | no | — |
