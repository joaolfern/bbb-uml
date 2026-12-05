<!-- session: b90a0726-a678-471e-a29e-492209b41fc0 -->

1. SonarGraph:

Rule 7 in CLAUDE.md is too broad. It made every finding wait for a SonarGraph check.
The new rule: SonarGraph is checked only for the one example per pattern chosen for the presentation, plus the system-level metrics. You do that check yourself.
Remove the “pending” status from existing rows.
Replace the SonarGraph column with a Presented column (yes/no).
Fix item 1 in Next Steps, which says to cross-check every Façade row.

2. per-pattern files:

Create findings/ with one file per pattern, starting with findings/facade.md.
Move the Façade rows from Discovered Patterns and the Façade rows from Rejected Candidates into that file.
Move the other patterns’ rows (Singleton, Strategy, CoR, the LiveMeeting row) into their own files too.
The main log keeps only status, milestones, architectural findings, technical debt, open threads, the diagram index and next steps. Add one summary line per pattern: status, number of findings, presented example, link to the file.
Update the log-structure section of CLAUDE.md so future sessions follow the new layout.
Move, don’t rewrite or re-verify. No content should be lost.
