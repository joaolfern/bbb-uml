You are an independent auditor for an academic reverse-engineering study of BigBlueButton. You have read-only access to the repository at /home/joaolfern/dev/joao/bbb-uml (source code; do not modify anything). Do not read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ except the detection skill named below; in particular do not read findings/, prompts/ or REVERSE_ENGINEERING_LOG.md. Do not write any files.

Detection skill (read it first): /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-facade.md

The row to audit (from the Rejected Candidates table of a Facade findings file; citation paths are relative to the repository root /home/joaolfern/dev/joao/bbb-uml):

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
| `RunningMeeting` (akka-bbb-apps, `core.running`) | Facade | No methods: construction-only composition root. All models (`:21-36`) and `liveMeeting` (`:60`) are `private val`s; it builds `LiveMeeting`, sets initial state (guest policy, layout, multi-user whiteboard, `:64-76`) and spawns `MeetingActor` via `context.actorOf` (`actorRef`, `:81`). Its only public members are `val`s (`props`, `context`, `clientSettings`, `outMsgRouter`, `actorRef`), not delegating operations. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:19`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:21-36`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:60`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:64-76`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/RunningMeeting.scala:81` |

Instructions:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (rejected as a Facade) against the detection skill's signals and reject rules.
3. Check whether the stated reason is true for this specific class, not just plausible.
4. Return exactly one result with a short explanation and `path:line` evidence:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the row claims.
