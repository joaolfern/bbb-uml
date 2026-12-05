<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Diagrams must contain only UML, nothing that explains UML or argues the finding. Make this systemic:

1. CLAUDE.md, Diagram Output Standard:
   - Remove the legend rule. Diagrams have no legend; the reader is expected to know UML. Notation rules (association vs dependency, «create», stereotypes) stay in CLAUDE.md as instructions for you, never on the diagram.
   - No role names on arrows, unless the role names a pattern participant (e.g. target, adaptee, successor).
   - No notes by default. Evidence for the pattern verdict (visibility, back-dependencies, counts) belongs in findings/<pattern>.md, not on the diagram. A note is allowed only if the diagram would be misread without it, and it must have a comment above it: ' note-justification: <why>.
   - Arrow labels only when they explain the kind of interaction (subscribes, publishes to, build*()).

2. scripts/lint_puml.py: drop the "stereotype not in legend" check. Add checks that flag: any legend block; any note without a note-justification comment; any role label (report it so I can confirm it names a pattern participant).

3. Apply to all diagrams under diagrams/. In facade-BbbWebApiGWApp: remove gw and messagingService, the legend, and the note "All members are public / No subsystem class references the facade" (confirm both facts are already in findings/facade.md; add them if not).

4. Re-render, open each image to check for overlaps, run the linter and the citation check, and list every note you kept with its justification.
</pasted_content id="414d">

