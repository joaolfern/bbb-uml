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
2. Check the claimed verdict (here: rejected as Chain of Responsibility) against the detection skill's signals and reject rules.
3. Check whether the stated reason is true for this specific candidate, not just plausible. Check each specific factual claim.
4. Return exactly one result:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code (say which part).
   - `verdict-wrong`: the code contradicts the classification (i.e. it should have been accepted as a Chain of Responsibility).
   - `evidence-invalid`: a citation does not show what the row claims (list each such citation and what it actually shows).
   Give a short explanation (at most ~150 words) and the `path:line` evidence you relied on. Also list any citation with a line offset, even if minor.

Row (Rejected Candidates table):

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
| export-annotations workers (`collector.js` → `process.js` → `notifier.js`) | Chain of Responsibility | **Hard-wired pipeline, not a chain of handlers (closer to Pipes and Filters).** The workers share no handler type: `WorkerStarter` only starts a worker thread by file name. Each stage always does its own work and then names its concrete successor in code, so there is no chain assembly in one place. The only routing decision (go through `process` or straight to `notifier`) is a `switch` on the job type inside the collector, not handlers deciding whether they can handle the request. Stages stop only on errors. | `bbb-export-annotations/lib/utils/worker-starter.js:11-21`, `:33-40` (start by name, no handler type); `bbb-export-annotations/workers/collector.js:123-124` (→ process), `:182-184` (→ notifier), `:187-198` (`switch (jobType)` picks the route), `:115` (stops on error); `bbb-export-annotations/workers/process.js:501-506` (→ notifier); `bbb-export-annotations/master.js:53-54` (starts collector) |
