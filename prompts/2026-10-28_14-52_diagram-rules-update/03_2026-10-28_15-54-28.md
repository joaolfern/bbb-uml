<!-- session: 9d34edb1-9f61-4705-b50b-dbaad368ee8d -->



<pasted_content id="3794">
1. adapter-OutMessageGatewayImp.puml: remove Boot and its two «create» arrows. Add ' omitted: Boot (creates and wires the adapter at startup; runtime wiring is not part of the pattern structure). Keep the layout with OutMessageGatewayImp directly below OutMessageGateway.
2. CLAUDE.md: delete the clause "Also draw the class that creates and wires the participants when no client references the concrete participant."
3. Report only, no changes: which other diagrams in diagrams/design-patterns/ draw an element only because of that clause (e.g. the Spring bean definitions in strategy-RecordingService), and what removing it would change.
4. Update the Adapter diagram description in findings/adapter.md. Keep the SonarGraph results about Boot (B7, D1) as they are; they describe dependencies, not the diagram.
Run lint_puml.py, render, check for overlaps. Do not commit.
</pasted_content id="3794">

