<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Clean up facade-BbbWebApiGWApp.puml:
1. Remove WebRedisSubscriberActor and its arrow from the diagram (keep the fact in findings/facade.md).
2. Remove role labels that just repeat the target type name (e.g. jsonMsgToAkkaAppsBus, msgToAkkaAppsEventBus, msgSender, redisStorage, publisher). Keep a role label only when it differs meaningfully from the type; keep the interaction labels (subscribes, publishes to, build*()). Update CLAUDE.md's diagram rule accordingly.
3. Check MeetingService.java:624 and :636: which RedisStorageService methods are called? If none of them is something the facade exposes (generate/validateSingleUseCaptionToken), it is not a bypass: remove the red arrow, the "bypass" legend entry, the bypass sentence in the note, and reword "partial bypass" in the findings row and SonarGraph checklist. If it is a facade operation, keep it and tell me which call.
4. Check other diagrams for the same "bypass" label and apply the same test.
Keep evidence comments, re-render, run the citation check, show me the result.
</pasted_content id="414d">





<pasted_content id="414d">
1. Add to the Diagram Output Standard in CLAUDE.md:
   - Draw only what supports the pattern claim. A relationship that does not help prove or reject the pattern (e.g. an object the class merely creates) stays in the findings file, not in the diagram.
   - Arrow labels use UML notation, not commentary. Use «create» for instantiation. Use a role name only when it adds meaning beyond the target's type name (a pattern role, or a name that differs from the type). Use a short verb only when it explains the kind of interaction (subscribes, publishes to).
   - After rendering, open the image and check that no text overlaps other text or arrows.

2. Add to .claude/skills/detect-facade/SKILL.md (reject rules or signals, wherever it fits):
   - Bypass: a client calls a subsystem class for functionality the facade offers. A client using a shared subsystem class for something the facade does not expose is not a bypass.

3. Create scripts/lint_puml.py and run it from the Stop hook after rendering. It flags, per .puml under diagrams/:
   - a role label equal to the target type name (case-insensitive);
   - rendered text (labels, notes, titles) containing a file path or a :line reference;
   - arrow labels longer than 4 words;
   - a non-standard stereotype not explained in the legend.
   Report file:line for each problem. It must not fix anything automatically.

4. Run the linter on all diagrams except facade-BbbWebApiGWApp and fix what it reports. Re-check every "bypass" label in findings/facade.md and the diagrams against the new bypass rule; if a row changes, explain why in the row.

5. Re-render, open each rendered image to check for overlapping text, run the citation check, and report: what the linter found, what you changed, and any bypass verdict that changed.
</pasted_content id="414d">

