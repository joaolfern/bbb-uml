<!-- session: e89eccb7-de91-4fd6-9119-f1b2844d3b12 -->

I'm attaching the screenshots from today's SonarGraph session. Organize them into a standard evidence structure that the harness can audit later. Do not commit.

1. Structure: create docs-llm/sonargraph/2026-10-27/ with these subfolders, and place each screenshot in the right one:
   - setup/            module roots, Ruby check
   - patterns/<pattern>-<Class>/   one folder per presented example (e.g. facade-BbbWebApiGWApp)
   - architecture/     graph overview, expanded cycle groups
   - metrics/          dashboard, histograms, I/A/D, ML, LCOO
   Rename each file to <nn>-<view>-<element>[-<part>].png, using only this view vocabulary: graph-in, graph-out, deps-in, deps-out, metrics, cycle, dashboard, histogram, roots. Number files in the order a reader should look at them. If a table spans several screenshots, keep them as parts -1, -2, … in row order.
   If you cannot tell what a screenshot shows or which element it is centred on, list it and ask me instead of guessing.

2. Transcribe every dependency table (deps-in, deps-out) into a .tsv next to its screenshots: one row per target with from, dependency type, to, scope, number of dependencies. Merge parts, drop rows duplicated by overlapping screenshots, and check the total against the element count in the table header (e.g. "Outgoing – From [82 elements]"). Report any mismatch. Do not transcribe the "Internal" section.

3. Write docs-llm/sonargraph/2026-10-27/session.md: date, SonarGraph edition/version if visible, the Core-JVM roots loaded (the 13 expected plus the 3 extras: akka-bbb-apps/target/scala-2.13/classes, bbb-common-message/target/scala-2.13/classes, bigbluebutton-web/pres-checker/src/main/java), that Ruby (record-and-playback) is not parsed, and the note "SonarGraph counts dependencies per file, not per class".

4. Write a manifest.md in each subject folder: one row per file with what it shows, the checklist items it covers (from the matching findings file's SonarGraph checklist, e.g. B1, C1), the observed result, and convergent / divergent / not checked. Take results only from what the screenshots show; where findings/<pattern>.md section E already records a result (Facade), reuse it and cite it. Mark transcribed tables as "transcribed from screenshot".

5. Write docs-llm/sonargraph/README.md documenting the conventions: one folder per session, the subfolders, the naming pattern, the view vocabulary, the manifest format, transcription of tables, and that screenshots are the only export available (no table copy).

6. Link each findings file's SonarGraph section (section E) to its folder, and add the folder to the log. Propose, without applying, a rule for .claude/skills/audit-findings/SKILL.md: "every SonarGraph result in section E must point to a file listed in a manifest", so I can add it myself.

Report: the final tree, files you could not classify, table count mismatches, and checklist items with no screenshot. [Image #2] [Image #3] [Image #4] [Image #5] [Image #6] [Image #7]
