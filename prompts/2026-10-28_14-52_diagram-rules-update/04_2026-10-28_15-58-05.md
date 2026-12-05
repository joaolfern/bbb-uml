<!-- session: 9d34edb1-9f61-4705-b50b-dbaad368ee8d -->



<pasted_content id="3794">
1. strategy-RecordingService.puml: remove the «Spring config» bean definitions element and its two arrows. Add ' omitted: bean definitions (Spring XML chooses and injects the concrete strategy at runtime; the choosing client is not part of the pattern structure, as in the course's Strategy diagram).
2. composite-rejected-Frame.puml: remove geoFactory and its two arrows, with an ' omitted: comment (only constructs Rectangle; the rejection does not depend on it).
3. Update each findings file's diagram description. In strategy.md, keep the statement that the strategy is chosen in Spring XML (resources.xml) as text, since it's still part of the finding.
Run lint_puml.py, render, check for overlaps. Do not commit.
</pasted_content id="3794">

