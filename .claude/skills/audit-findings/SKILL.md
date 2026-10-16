---
name: audit-findings
description: Use after a pattern search to independently verify a sample of the rows in a findings/<pattern>.md file.
---

Audits a pattern file without trusting the session that produced it. It reports problems; it never fixes them.

## Input
A pattern file, e.g. `findings/facade.md`, and the matching detection skill (e.g. `.claude/skills/detect-facade/SKILL.md`).

## Step 1: Citation check
Run `python3 scripts/check_citations.py findings/<pattern>.md`. Record every reported problem in the audit file as `evidence-invalid`. Do not fix them.

## Step 2: Sample
- Always include the row marked `Presented: yes`, if any, and every Findings row with confidence `confirmed`.
- Pick 3 random rows from the remaining Findings rows (any other confidence) and 3 random rows from Rejected Candidates. If a section has fewer rows, take all of them.
- Make the choice reproducible: number the remaining Findings rows (after removing the always-included ones) and the Rejected Candidates rows, each from 1, and select with
  `python3 -c "import random; random.seed('<pattern>-<YYYY-MM-DD>'); print(sorted(random.sample(range(1, N+1), k)))"`
  Record the command and the selected row numbers in the audit file.
- If a selected row groups several classes, audit one of them (pick it the same way) and also mark the row as `grouped`.

## Step 3: Independent verification
For each sampled row, launch a fresh subagent. Give it only:
- the row, copied verbatim;
- the path of the detection skill;
- read access to the repository (`..`).
Do not give it the original subagent reports, the log, or your own opinion of the row.

Instruct the subagent to:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict against the detection skill's signals and reject rules.
3. Check whether the stated reason is true for this specific class, not just plausible.
4. Return one result with a short explanation and `path:line` evidence:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the row claims.

Verify each subagent result yourself by opening at least one location it cites before accepting it.

## Step 4: Output
Write `findings/audit-<pattern>.md`:

- Date, sampling command and selected rows.
- Citation check result.
- Table: `| Row | Class | Section | Result | Explanation | Evidence |`
- Summary line, e.g. `7 audited: 5 holds, 1 reason-imprecise, 1 verdict-wrong, 0 evidence-invalid; 1 grouped row`.
- If any row is `verdict-wrong` or `evidence-invalid`, recommend auditing 3 more rows from the same section, and stop.

Add the summary line and a link to the audit file to the pattern's line in the log's Patterns Summary.

## Rules
- Never edit `findings/<pattern>.md`. The user decides what to correct.
- Never audit rows in the same context that produced them.
- Saving dispatch prompts under prompts/<input>/agents/ is required and does not violate independence.