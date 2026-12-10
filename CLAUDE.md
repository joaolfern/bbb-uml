# Context: BigBlueButton (BBB) Reverse Engineering

## Objective
Map the architecture of the BigBlueButton system, identifying its design patterns and analyzing how its subsystems communicate. The final deliverable is a set of UML diagrams.

## Diagram Output Standard
All generated diagrams MUST use **PlantUML** syntax. Store them in category folders, e.g. `diagrams/architecture/` and `diagrams/design-patterns/`.

File names use lowercase kebab-case:
- Architecture views: `view-<name>.puml` (e.g. `view-deployment.puml`, `view-pubsub-channels.puml`)
- Architectural patterns: `pattern-<name>.puml` (e.g. `pattern-layers.puml`)
- Design patterns: `<pattern>-<ClassName>.puml`, named after the class that plays the central role (e.g. `facade-RunningMeeting.puml`, `state-MeetingState.puml`)

Every finding row with confidence `confirmed` (deliberate, framework-imposed or language-imposed) has a diagram, linked from its Diagram cell and listed in the viewer manifest. `probable` and `hypothesis` rows and rejected candidates get one only when presented.

Before creating a diagram, check whether one already exists for the same subject and update it instead of creating a duplicate.

Every `.puml` under `diagrams/` includes the shared style right after `@startuml` with `!include ../style.iuml` (classic GoF/UML look: no class circles, `strictuml`, white backgrounds, black lines, no shadows, sans-serif font). Declare interfaces with the `<<interface>>` stereotype so it shows above the name.

Diagrams contain only UML: nothing that explains UML or argues the finding. The reader is expected to know UML, so diagrams have no legend; the notation rules below (association vs dependency, «create», stereotypes) are instructions for you, never text on the diagram. Source paths and line numbers go only in evidence comments, never in rendered text (labels, titles, names). No code or pseudocode in diagrams; behaviour is shown in the snippets. Partial views say what is shown: 'N of M shown'. One operation per line.

- Operation signatures: keep every return type; keep a parameter only when it matters to the pattern (e.g. the argument that selects the product in a parameterized factory method) and replace the others with `...`. Write `name(param : Type, ...) : ReturnType`, with spaces around each colon; operations without parameters keep `()`. Example: `+validate(...) : Map<String, String>`, `-initializeRequest(apiCall : ApiCall, ...) : Request`.
- Draw only what supports the pattern claim. A relationship that does not help prove or reject the pattern (e.g. an object the class merely creates) stays in the findings file, not in the diagram.
- Draw every pattern participant and every client (a class that calls a participant's operations). Omit classes only when there are more than 8 clients; then title the group "N of M shown" and add `' omitted: <class> (<reason>)` per omitted class.
- Production status (dormant, deprecated, rarely used) is not a reason to omit a class. Never draw test code. Omit forwarders (classes that only receive a participant and pass it on without calling it), with an `' omitted:` comment.
- No role names on arrows, unless the role names a pattern participant (e.g. target, adaptee, successor).
- Arrow labels only when they explain the kind of interaction (subscribes, publishes to). Arrow labels never contain method names. Use «create» for instantiation. No commentary, counts or verdicts on arrows.
- No notes by default. Evidence for the pattern verdict (visibility, back-dependencies, counts) belongs in `findings/<pattern>.md`, not on the diagram. A note is allowed only if the diagram would be misread without it, and it must have a comment directly above it: `' note-justification: <why>`.
- After rendering, open the image and check that no text overlaps other text or arrows.
- `python3 scripts/lint_puml.py` checks these rules (it also runs from the Stop hook) and only reports; fix what it finds by hand.

Diagrams must be auditable:
- Every element and relationship in a `.puml` must have a `' evidence: path:line` comment directly above it. Paths are relative to `bbb-source/` (the BigBlueButton repository root); a header comment may declare abbreviations (`'   GW = path/to/File.scala`, or a directory `'   CMR = path/to/dir` used as `CMR/File.scala:12`).
- When a finding row changes, update its diagram in the same step.

## Code Snippets
Produce snippets only for presented examples (including presented rejected candidates), in `findings/snippets/<pattern>-<ClassName>.md`.
- Extract code verbatim from the repository with a command (e.g. `sed -n`); never retype or simplify code.
- Organize the snippet in parts, one per participant of the pattern, in the order the request flows. Each part has a heading with `path:line-line` and one line describing its role in the pattern.
- Breadth over depth: show every participant briefly rather than one in detail. Omit logic bodies that do not show the pattern's structure.
- When cutting lines inside a part, mark the gap with a comment like `// ... (lines X-Y omitted)`.
- Keep each part short (about 3-10 lines) and the whole snippet readable on one slide (about 25-30 lines).
- For a rejected candidate, show the code that proves the rejection reason.

## Logging System and Prompt History
Prompts are logged automatically to `prompts/` by two hooks: `.claude/hooks/log_prompt.py` (UserPromptSubmit) writes the files, `.claude/hooks/session_meta.py` (Stop) titles the session folder and records the models. Layout:
```
prompts/
  <YYYY-MM-DD_HH-MM>_<title>/   one folder per Claude Code session; `_untitled` until the Stop hook
                                renames it from Claude Code's own session title (once; a folder
                                renamed by hand is never touched again)
    session.md                  title, session id, start, `## Models` (main session + every subagent) — hooks only
    <NN>_<YYYY-MM-DD_HH-MM-SS>.md   user input NN, verbatim — written by the hook only
    agents/                     auto-generated multi-agent traffic
      <NN>_<stamp>_dispatch-<milestone>-<agentId>.md   prompt Claude sent to a subagent while serving input NN — written by Claude
      <NN>_<stamp>_report-<agentId>.md                 subagent hand-back; header gives agent type and actual model — written by the hook
      <NN>_<stamp>_notification-<taskId>.md            background-task notification — written by the hook
  external/                     prompts from outside Claude Code (e.g. claude.ai planning)
  MIGRATION.md                  old -> new paths of the 2026-12-05 move from per-input folders
```
Rules:
- Never write, edit or move the input files (`<NN>_<stamp>.md`) or `session.md`; they are written by the hooks only and input files contain only the user's own input.
- Never put agent output into an input file; auto-generated content belongs in the session's `agents/` subfolder.
- When dispatching a subagent, save its full prompt to the current session's `agents/` folder as `<NN>_<stamp>_dispatch-<milestone>-<agentId>.md` (the session folder is the one whose `session.md` names this session's id; NN is the number of the newest input file in it). Write it right after launching the subagent, once its agent ID is known, using the local time of dispatch as `<stamp>`.
- Model traceability (from 2026-12-05 on; earlier records are left as they are): every dispatch file starts with a header block giving `agent-type`, `model` (the model requested, or `inherited`), `effort` (if set) and `account` (which of the user's accounts ran it, as the user names it; ask if unknown). The model the subagent actually ran on is recorded by the hooks (report header and `session.md`); if it differs from the request, the actual model is the one cited. The log's milestone table for each search has a `Model` column, and every audit and verification entry in the log names the model of the session that produced it. For a Workflow run, record the run ID and the model of each agent in the dispatch file.
 
## Required Structure for `REVERSE_ENGINEERING_LOG.md` and `findings/`
Findings live in one file per pattern under `findings/` (kebab-case pattern name, e.g. `findings/facade.md`, `findings/chain-of-responsibility.md`). The main log only summarizes and links to them.

### `REVERSE_ENGINEERING_LOG.md` must always contain:
Current Status: What is currently being analyzed and where the last session stopped, including the milestone checklist of the current task.
Patterns Summary: One line per pattern: status · number of findings (by confidence, plus rejections) · presented example (or "not chosen yet") · link to `findings/<pattern>.md`.
Architectural Findings: Subsystems identified, the channels and protocols connecting them, the current conclusion on whether the system follows a layered or pub/sub architecture, with evidence, and the system-level SonarGraph metrics as provided by the user.
Diagram Index: Links to every diagram file, one line each describing what it shows. Do not paste diagram code into the log.
Technical Debt / God Objects: Cycles, bloated classes and other structural issues, with `path:line` evidence.
Open Threads: Dependencies or findings that lead outside the current scope, with `path:line`.
Next Steps (Backlog): What to investigate next.

Do not put pattern finding rows or rejected-candidate rows in the log.

### Each `findings/<pattern>.md` must contain:
Presented Example: Which finding is used in the presentation (or "Not chosen yet"), its SonarGraph checklist, and — once the user has provided SonarGraph results — the `convergent`/`divergent` outcome per checklist item.
Findings: A table with one row per pattern occurrence:

   | Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
   |---|---|---|---|---|---|---|

   - Evidence: `path:line` citations supporting the claim.
   - Confidence: `confirmed`, `probable` or `hypothesis`.
   - Presented: `yes` or `no`. At most one `yes` per pattern file.
   - Diagram: relative link to the `.puml` file (`../diagrams/...`).
Rejected Candidates: Classes that resembled this pattern but failed verification, with the reason and evidence (e.g. "not a Façade: clients bypass it at `path:line`"), in a table `| Candidate | Pattern | Reason | Evidence |`.

One candidate per row in findings and rejected tables, each with its own reason and evidence.

### SonarGraph
SonarGraph is a desktop GUI tool that the user runs manually; Claude has no access to it. Claude never runs it, never delegates it to a subagent, and never states a SonarGraph result (metric, dependency, cycle, screenshot content) it was not given by the user.

Scope: only (a) the one example per pattern chosen for the presentation and (b) the system-level metrics. Do not prepare checks for other findings, and do not mark findings as waiting for one.

1. Before the check: when a pattern's presented example is chosen, write a SonarGraph checklist in that pattern file's Presented Example section (see `findings/facade.md` for the reference format), with:
   - elements to locate: the central class, subsystem classes, clients and their packages/modules, with source paths;
   - dependencies expected present if the finding is correct (e.g. clients → facade, facade → subsystem classes) and expected absent (e.g. subsystem → facade, clients → subsystem classes), each backed by `path:line` evidence;
   - known exceptions already recorded in the finding (e.g. bypassing clients, package cycles caused by shared message types), so they are not mistaken for divergences.
   Then add a Next Steps item asking the user to run the check.
2. After the check: when the user provides SonarGraph results (screenshots or numbers), compare each checklist item with what was observed and record it as `convergent` or `divergent`, quoting the observed value. Write the outcome in the pattern file's Presented Example section and update that pattern's line in the log's Patterns Summary. A divergence that contradicts the finding must be re-checked in the source code and, if it holds, change the finding's confidence. System-level metrics go in the log's Architectural Findings, attributed to the user's SonarGraph run and date.

## Interaction Rules
1. Report each finding as: claim, evidence (`path:line`), confidence. Use the course terminology (e.g. Façade, afferent coupling, skip call, abstractness) and state uncertainty explicitly instead of hedging.
2. Use the project skills to detect design patterns. Never claim a pattern without `path:line` evidence from the source code. Call topology or fan-in/fan-out alone is not sufficient evidence.
3. Distinguish deliberate design decisions from patterns imposed by the language or a framework (e.g. Scala `object` singletons, Netty pipeline factories). Report both, but label them accordingly.
4. Work iteratively. This analysis spans many sessions; do not try to finish everything in one. Prefer verifying fewer findings thoroughly over covering more superficially.
   - Treat each candidate as an atomic unit: trace all its participants and dependencies until it can be classified (`confirmed`, `probable`, `hypothesis` or rejected) with evidence. Stop only between candidates, never in the middle of one.
   - If a dependency leads outside the current scope, do not drop it and do not chase it indefinitely: record it in the log as an open thread.
   - After each classified candidate, add its row to `findings/<pattern>.md` and update that pattern's line in the log's Patterns Summary, not only at the end of the session.
   - Deferring work is expected, but never silent. A search is only complete when every subsystem has been checked or explicitly ruled out with a reason.

## Project Dir
The BigBlueButton source code is in `bbb-source/` (git-ignored clone of https://github.com/bigbluebutton/bigbluebutton.git, pinned at commit `4c3a477fe3e34a7da6854c491be2c8d02e83c083`; setup in README "Workspace setup"). Everything else in this repository is the analysis: write all outputs outside `bbb-source/`, never modify files inside it.

## Execution Strategy
For any repository-wide task (e.g. a pattern search):
1. Plan first: enumerate the subsystems and estimate their size. Record them as milestones (a checklist) in `REVERSE_ENGINEERING_LOG.md` before starting.
2. Decide per milestone whether to analyze it directly or delegate it to a subagent. Prefer subagents for large subsystems, to keep the main context clean.
3. When delegating, instruct the subagent to read the relevant skill file (e.g. `.claude/skills/detect-facade/SKILL.md`) and return findings in the skill's evidence and confidence format. Save the full dispatched prompt under `prompts/<session>/agents/` (see Logging System) and record in the log a short summary of the instructions plus a link to those files.
4. Verify subagent results before accepting them: open at least the cited declaration and one delegating method for each reported finding.
5. Tick off each milestone in the log as it completes. Accepted and rejected candidates go to `findings/<pattern>.md`; findings crossing subsystem boundaries go to the log's Open Threads.
6. After completing a pattern search (exhaustive or targeted), run `python3 scripts/check_citations.py findings/<pattern>.md diagrams/design-patterns/<pattern>-*.puml` and fix any reported problem. Then run the audit-findings skill on that pattern file. Never audit findings in the same context that produced them.

## Session Handoff
Every session that changes the repository ends with a handoff, written before the final commit and included in it:
- Write `plans/handoffs/<YYYY-MM-DD_HH-MM>_<kebab-summary>.md` (local time). Never edit or overwrite an earlier handoff; write a new one.
- Contents: **Where things stand** (what was done, with commit hashes; decisions pending from the user; what is not audited yet); **How it ran** (deviations from the plan and lessons the next session must repeat or avoid); **Next session prompts**: one ready-to-paste prompt per next task and account, based on the "Session handoff template" in the current plan in `plans/`, each naming the account, the latest handoff file, and ending with "Then write the handoff and commit."
- Link the new handoff from the first bullet of Current Status in `REVERSE_ENGINEERING_LOG.md` ("Latest handoff: ...").
- End the final reply to the user with the next-session prompt(s).
- Exception: sessions that build the diagram viewer (working through `features/diagram-viewer/specs/tasks.md`) write no handoff and do not touch "Latest handoff". Their state lives in `tasks.md`: ticked boxes, plus a one-line note next to any task that is in progress, skipped or cut. They still commit their work.

## Git
- Commit messages are a single line (`type[scope]: summary`, e.g. `feat[docs]: detect state`), with no body.
- Do not add a Claude `Co-Authored-By` trailer or any other AI attribution to commits.
