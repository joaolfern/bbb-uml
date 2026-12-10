- agent-type: general-purpose
- model: opus (actual: claude-opus-5-5, `pickedEffortModel` in subagents/agent-<id>.meta.json)
- effort: not set
- account: 2
- workflow run ID: none (parallel background Agent call)
- plan: plans/2026-12-09-system-wide-snippets.md, step 2

---

You are writing code snippets for already-classified Chain of Responsibility findings in the BigBlueButton reverse-engineering repo (/home/joaolfern/dev/bbb-uml). Source: bbb-source/ (read only, pinned commit 4c3a477fe3e34a7da6854c491be2c8d02e83c083).

Read first:
- CLAUDE.md, section "Code Snippets".
- .claude/skills/detect-chain-of-responsibility/SKILL.md, the "Snippet:" list (what each part must show).
- findings/snippets/chain-of-responsibility-BaseWorker.md — the reference format; copy its header style, write "(finding)" instead of "(presented example)".
- findings/chain-of-responsibility.md — the row for each item below.

Tier 1 items (diagram id → central class; the row has a diagram; output file findings/snippets/<diagram id>.md):
- chain-of-responsibility-ApolloLink → ApolloLink (framework-imposed)
- chain-of-responsibility-ExpressApp → ExpressApp (framework-imposed)
- chain-of-responsibility-InboundPipelineFactory → InboundPipelineFactory (framework-imposed)

Tier 2 items (output file → central class as in the row; probable/hypothesis, no diagram):
- findings/snippets/chain-of-responsibility-ApiService-routes.md → `ApiService.routes` (akka-bbb-fsesl) (probable, framework-imposed)
- findings/snippets/chain-of-responsibility-tiptap-extensions.md → tiptap `extensions` list of the shared-notes editor (hypothesis, framework-imposed)
Every `probable` and `hypothesis` row of findings/chain-of-responsibility.md's Findings table must be covered; if you find one that is not listed above, write it too, with a file name by the same rule (findings/snippets/chain-of-responsibility-<CentralClass>.md, central class without punctuation) and say so in your report.

For each item:
1. Read its row and, for tier 1, diagrams/design-patterns/<id>.puml (participants and evidence comments). For tier 2 the participants are those in the row's Participants cell.
2. Write the snippet file: one "### N. `path:a-b`" part per participant, in request-flow order, each with one line on its role. Extract every code line with `sed -n 'a,bp' bbb-source/<path>`; never retype or simplify; mark cuts with "... (lines X-Y omitted)" in the language's comment syntax. 3–10 lines per part, about 25–30 code lines per file.
3. Cite only ranges the row or the .puml already cites, or lines inside the same declaration. Header first line: "(finding)" for tier 1, "(finding, <confidence>)" for tier 2.
4. Run `python3 scripts/check_snippets.py <your files>` (verbatim checker: every code line must equal the source line at its position; a jump between two ranges of the same file needs a gap marker that names exactly the skipped lines) and fix your snippets until it reports 0 errors.

Write only the snippet files listed above. Do not edit findings/, diagrams/, viewer/ or anything else.

Report, per item: file written; parts (heading + participant); total code lines; and DISCREPANCIES — any cited line that does not hold what the row says, any drawn participant you could not find in the code, any reason the code read as a whole weakens the row's claim or confidence, and for tier 2 any code that would strengthen it (e.g. a citable client) (with path:line). Say "none" if none. Do not fix discrepancies yourself.
