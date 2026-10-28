<!-- session: 9d34edb1-9f61-4705-b50b-dbaad368ee8d -->



<pasted_content id="3794">
Step 1 only. Do not edit any diagram.
In CLAUDE.md (and the uml-notation skill if it has the same rules), replace the two bullets added in commit e0a6d5f1a6 and fix the label rule:
- "Draw every pattern participant and every client (a class that calls a participant's operations). Also draw the class that creates and wires the participants when no client references the concrete participant. Omit classes only when there are more than 8 clients; then title the group 'N of M shown' and add ' omitted: <class> (<reason>) per omitted class."
- "Production status (dormant, deprecated, rarely used) is not a reason to omit a class. Never draw test code. Omit forwarders (classes that only receive a participant and pass it on without calling it), with an ' omitted: comment."
- In the arrow-label rule, remove the build*() example and add: "Arrow labels never contain method names."
Then report, for every .puml in diagrams/design-patterns/, which elements and labels the new rules would remove or change, and which they would keep. Report only.
</pasted_content id="3794">

