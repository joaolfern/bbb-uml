# Handoff — 2026-12-09 21:53: audit of the 26 confirmed-finding diagrams

Written by the main session on claude-opus-5-5, account 1, branch `refactor`. Previous handoff: [2026-12-09_21-39_diagram-every-confirmed-finding.md](2026-12-09_21-39_diagram-every-confirmed-finding.md).

## Where things stand
- **Audit done.** All 26 diagrams added on 2026-12-09 were audited with the diagram part of `audit-findings`. This session did not draw any of them. Each diagram got its own fresh `general-purpose` subagent (model `opus`, recorded as `opus` in `session.md`). The subagent received only the findings row verbatim, the `.puml` path, the detect-skill path and read access to `bbb-source/`. I checked each result by opening at least one cited location.
- **Result: 26 audited: 7 holds, 17 reason-imprecise, 0 verdict-wrong, 2 evidence-invalid. Every pattern verdict holds.**
  - Singleton 14: 3 holds, 10 reason-imprecise, 1 evidence-invalid. In `DatabaseConnection`, the `BigBlueButtonActor` element cites the companion `object` at `:25` instead of the class at `:36`, and the omitted line `CaptionTypes` should be `CaptionDAO`.
  - Adapter 6: 3 holds, 3 reason-imprecise.
  - Factory Method 2: 1 holds, 1 reason-imprecise.
  - Chain of Responsibility 3: 2 reason-imprecise, 1 evidence-invalid. In `InboundPipelineFactory`, `Client.java:117/118` should be `:116/:117`.
  - Observer 1: 1 reason-imprecise.
- **Where it is recorded.** Each pattern's results are a new dated section at the end of `findings/audit-<pattern>.md` (singleton, adapter, factory-method, chain-of-responsibility, observer). Each section has a results table and a "Proposed fixes (not applied)" list, which covers both diagram fixes and row fixes. The audit part of the five Patterns Summary lines, Current Status and Next Steps 0d are updated in the log.
- **Recurring issues:**
  - Nullable types are dropped (`| null` / `| undefined`).
  - Some `Clients` / built-ins packages have no evidence comment.
  - Partial member lists give "N of M" only in a comment, never in rendered text.
  - A few member counts are wrong (AudioManager "71", ConnectionStatus "43" → 38).
  - Row counts are wrong: DatabaseConnection 51 → 52, Settings 46 → 45, ClientSettings "~25" → 18, Adapter "15 operations" → 14 (the last was already flagged on 2026-12-07).
- **Pending user decisions:**
  1. Which proposed fixes to apply (Next Steps 0d).
  2. How a framework's per-call successor (`next` / `forward`) should be drawn in the ApolloLink and ExpressApp CoR diagrams. They currently use a `0..1 successor` self-association; the alternative is a dependency on the parameter type or an ordered aggregation held by the app. One convention should cover both.
- **Nothing was fixed.** No diagram, findings row or viewer file changed. Citation check on the five pattern files and their diagrams: 0 problems. The new audit sections add no citation problems. The 6 problems in `audit-adapter.md` and 2 in `audit-chain-of-responsibility.md` come from earlier sections.

## How it ran (lessons)
- The pasted prompt said "account <N>". I asked, and the answer was account 1. Next time fill in the account before pasting.
- Each subagent got a two-line Agent prompt that pointed to an instructions file in the scratchpad (row inlined, paths, task, output format). The dispatch record in `prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/` contains both the Agent prompt and the full file content. This keeps the main context small and the record complete.
- All 26 were launched in one message, and they finished in 25–52 s each.
- The Stop hook renamed the session folder from `_untitled` to `diagram-findings-audit-handoff` while the agents were running. Look the folder up by session id, not by the name it had at start.
- `check_citations.py` resolves a bare `:N` against the last full path on the same line. In audit tables, write the full path again whenever the file changes within a cell.
- Subagents disagreed on when a wrong citation is `evidence-invalid` and when it is `reason-imprecise`. Example: LiveKit's `LK:24` package citation was rated reason-imprecise because a second citation in the same comment is correct. I kept their ratings and recorded the detail.

## Next session prompts

### Apply the approved diagram-audit fixes (account 1 or 2, Thu 12-10, after the user has chosen)
```
This is account <1/2>. Latest handoff: plans/handoffs/2026-12-09_21-53_audit-confirmed-diagrams.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: apply the diagram-audit fixes I approve from the "Proposed fixes (not applied)" lists of the 2026-12-09 sections in findings/audit-{singleton,adapter,factory-method,chain-of-responsibility,observer}.md (Next Steps 0d). My choices: <list, or "all">. CoR successor convention: <association | parameter dependency | ordered aggregation>.
- Re-open each cited location before changing a diagram or row; keep the evidence comments in step.
- Render only the changed .puml files, open each image and check for overlaps; run python3 scripts/lint_puml.py and python3 scripts/check_citations.py findings/<pattern>.md diagrams/design-patterns/<pattern>-*.puml for each touched pattern.
- Rebuild the viewer with the build-diagram-viewer skill (npm run check, make viewer).
- Add a dated note to each audit section saying which fixes were applied; update Next Steps 0d.
Then write the handoff and commit.
```
