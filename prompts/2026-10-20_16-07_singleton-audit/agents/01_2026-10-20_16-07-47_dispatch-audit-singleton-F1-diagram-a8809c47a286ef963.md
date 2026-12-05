You are independently auditing a PlantUML diagram that illustrates one row of a design-pattern findings table from a reverse-engineering study of BigBlueButton. You did not produce it; do not trust it.

Inputs:
- Diagram: /home/joaolfern/dev/joao/bbb-uml/docs-llm/diagrams/design-patterns/singleton-DataStore.puml (its shared style include ../style.iuml may be read too).
- Detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-singleton/SKILL.md
- Repository (read-only): /home/joaolfern/dev/joao/bbb-uml (evidence paths are relative to this root; the diagram header declares abbreviations).
- Do NOT read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ other than the three files above. Do not modify any file.

The row, copied verbatim (with its table header):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Singleton (GoF), deliberate | `DataStore` | clients `RecordingImportHandler`, `RecordingExportHandler` (live), `RecordingServiceDbImpl` (dormant); shared resource Hibernate `SessionFactory` | declaration `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19`; mechanism: static self-typed field `:24`, private ctor `:26` (opens the `SessionFactory`, `:27`, `:31-38`); access point `getInstance()` `:41-46` (lazy, creates on first call `:42-43`); concurrency: none — unsynchronized check-then-act at `:42-43`, so two threads could each build a `SessionFactory`; in practice the only live caller is the single-threaded CLI `RecordingApp.main` (`bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:11`, no `Thread`/`Executor`/`synchronized` in `bbb-recording-imex/src/main`); clients via the access point: `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35`, `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:39`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:42` (not wired in Spring: `bigbluebutton-web/grails-app/conf/spring/resources.xml:162`); no other instantiation: `grep -rn "new DataStore\b\|new DataStore(" --include=*.java --include=*.scala --include=*.groovy --include=*.xml .` → only `DataStore.java:43`; not a Spring bean (no XML/Groovy reference) | confirmed (re-verified against the rewritten skill 2026-10-20) | yes | [singleton-DataStore.puml](../diagrams/design-patterns/singleton-DataStore.puml) |

Check that every element and arrow in the .puml matches the row and the cited code:
- each element (class, package, attribute, operation, stereotype) and each relationship has a `' evidence: path:line` comment directly above it;
- the cited code actually shows that element or relationship (open each cited line: names, visibility, static-ness, types, parameter names, operation list; relationship kind — association vs dependency — and direction);
- the partial-view label ("2 of 3 shown") is accurate;
- nothing drawn contradicts or goes beyond the row.

Return exactly one result for the diagram, with a short explanation and `path:line` evidence:
- `holds`: everything drawn is supported by the code and the row.
- `reason-imprecise`: the diagram supports the verdict, but some element/label does not exactly match the code.
- `verdict-wrong`: the diagram contradicts the classification.
- `evidence-invalid`: an evidence comment does not show what it claims.
List each element or arrow that fails, and separately any minor gaps that do not change the result. Keep the report under 400 words.
