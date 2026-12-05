<!-- session: b8cdab8b-5709-43f6-9067-632c0bb5d1b0 -->



<pasted_content id="a76f">
Transcribe the three I/A/D screenshots in sonargraph/2026-10-27/metrics/ (100 Java packages: Distance, Instability, Abstractness) into metrics/04-metrics-iad.tsv, checking the count is 100. Then:
1. Plot the main-sequence chart (x = Instability, y = Abstractness, the line A + I = 1, zones of pain and uselessness shaded lightly), labelling only the packages with |D| ≥ 0.75, and save it as metrics/05-main-sequence.png.
2. Verify against the code: are the core.apps.* and core2.message.handlers.* packages abstract mainly because of Scala traits (handler traits mixed into MeetingActor)? Are the D ≈ −1 packages domain, message, exception and utility classes? Cite examples.
3. Write the interpretation in findings/architecture.md (or a new findings/metrics.md), with the median and the three groups.
Do not commit.
</pasted_content id="a76f">

