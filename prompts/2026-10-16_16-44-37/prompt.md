<!-- session: b90a0726-a678-471e-a29e-492209b41fc0 -->



<pasted_content id="cd96">
Targeted fixes only. Do not re-audit or re-verify any other rows.

1. findings/facade.md, Rejected Candidates: split the `RunningMeeting`, `LiveMeeting` row into two rows.
   - `RunningMeeting` (akka-bbb-apps, core.running): no methods; construction-only composition root. All models and `liveMeeting` are private; it builds `LiveMeeting`, sets initial state and spawns `MeetingActor` (`actorRef`). Cite `RunningMeeting.scala` lines for the private vals and the `context.actorOf` call.
   - `LiveMeeting`: exposes the models publicly and is dereferenced by other files. Open `LiveMeeting.scala:11-30` and confirm the public fields before writing the reason. Keep the "137 files" count only if you can confirm it with one grep; otherwise drop the number.

2. CLAUDE.md: add the rule "One candidate per row in findings and rejected tables, each with its own reason and evidence." Do not split the other existing grouped rows.

3. .claude/skills/audit-findings/SKILL.md:
   - Step 2: always include the presented row and every `confirmed` row; sample 3 from the remaining findings and 3 from the rejected candidates.
   - Add: "Saving dispatch prompts under prompts/<input>/agents/ is required and does not violate independence."

4. Run the audit-findings procedure on the new `RunningMeeting` row only, as a test. Report the result in chat; do not write an audit file for it.

Show me the CLAUDE.md and SKILL.md diffs before saving.
</pasted_content id="cd96">

