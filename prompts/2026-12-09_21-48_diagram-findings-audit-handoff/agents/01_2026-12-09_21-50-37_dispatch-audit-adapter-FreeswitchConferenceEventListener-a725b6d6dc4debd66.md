- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram adapter-FreeswitchConferenceEventListener.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/adapter-FreeswitchConferenceEventListener.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Adapter (object adapter; deliberate, project-owned; full search 2026-12-06, AF3) | `FreeswitchConferenceEventListener` (akka-bbb-fsesl) | Target `ConferenceEventListener` (one operation `handleConferenceEvent(VoiceConferenceEvent)`); Adapter `FreeswitchConferenceEventListener` (the only implementation); Adaptee `IVoiceConferenceService` (15 operations, one per event kind, with unpacked primitive parameters), received in the constructor; translation: one generic event call is queued and then dispatched by `instanceof` into the matching specific call, e.g. `VoiceUserJoinedEvent` → `vcs.userJoinedVoiceConf(room, voiceUserId, userId, callerIdName, …, uuid)`, `VoiceUserMutedEvent` → `vcs.userMutedInVoiceConf(room, userId, muted)`; clients holding the Target: `ESLEventListener` (field), `ConnectionManager` (field, passed to the commands' `handleResponse`), `GetAllUsersCommand.handleResponse`, and likewise `GetUsersStatusCommand`, `ConferenceCheckRecordCommand`, `CheckFreeswitchStatusCommand` (added 2026-12-09 when drawing the diagram; `ConnectionManager` only forwards the Target and is omitted from the diagram); created in `Boot` with the `VoiceConferenceService`. Extra behaviour: async queueing on a thread pool. Second stage of a three-adapter chain on the inbound voice-event path (`ESLEventListener` → this → `VoiceConferenceService`) | Target: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/events/ConferenceEventListener.java:22-23`; adapter: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:30`; adaptee field + constructor: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:39-43`; adaptee type: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/IVoiceConferenceService.java:9`; translation: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:156-157` (queue), `:57-62`, `:77-79`; queueing: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/FreeswitchConferenceEventListener.java:34-36`; clients: `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:33`, `:160`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:55`, `:142`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/GetAllUsersCommand.java:55`, `:114`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/GetUsersStatusCommand.java:37`, `:122`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/ConferenceCheckRecordCommand.java:36`, `:46`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/actions/CheckFreeswitchStatusCommand.java:32`, `:39`; creation: `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:38` | confirmed | no | [adapter-FreeswitchConferenceEventListener.puml](../diagrams/design-patterns/adapter-FreeswitchConferenceEventListener.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/adapter-FreeswitchConferenceEventListener.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
- The detection skill: `/home/joaolfern/dev/bbb-uml/.claude/skills/detect-adapter/SKILL.md`. Read it first.
- Read access to the BigBlueButton source in `/home/joaolfern/dev/bbb-uml/bbb-source/`. All `path:line` citations in the row and in the diagram are relative to `bbb-source/`. The diagram header may declare abbreviations (e.g. `'   AB = path/to/dir`, used as `AB/File.ts:12`).

Do not read any other file of the analysis repository (findings/, the log, prompts/, plans/, other diagrams, snippets). Do not edit anything.

## Task
Check that every element and arrow in the `.puml` matches the row and the cited code:
1. Every element (class, interface, operation, attribute, package/group) and every relationship has a `' evidence: path:line` comment directly above it.
2. Open each cited location (and enough surrounding code to judge it) and check that it shows that element or relationship: the class/function exists there, the operation signature and return type match, the arrow kind is right (realization vs inheritance vs association vs dependency vs «create»), the multiplicity/visibility drawn matches the code.
3. Nothing drawn contradicts or goes beyond the row (e.g. participants, clients or claims not in the row, or a role the code does not support). Also check that pattern participants and clients named in the row are drawn, or listed as `' omitted:` with a reason, and that any "N of M shown" count matches the comments.
4. Check the drawn structure against the detection skill's signals and reject rules for this pattern.

## Output
Return one overall result for the diagram:
- `holds`: every element and arrow is supported by the code and the row.
- `reason-imprecise`: the diagram supports the verdict, but some element, label, signature or arrow does not match the code exactly.
- `verdict-wrong`: the drawn structure, as checked in the code, contradicts the pattern classification.
- `evidence-invalid`: an evidence citation does not show what is drawn (wrong file/line, or line off).

Then list each element or arrow that fails, one per line: what is drawn, the cited `path:line`, what the code actually shows (with the correct `path:line`), and a proposed fix. If nothing fails, say so. End with a 1–3 sentence explanation of the overall result, with `path:line` evidence. Keep the report under 500 words.
