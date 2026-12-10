- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram adapter-SFUAudioBridge.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/adapter-SFUAudioBridge.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Adapter (object adapter; deliberate; the Adaptee is the project-owned `AudioBroker`; full search 2026-12-06, AF4) | `SFUAudioBridge` (bigbluebutton-html5) | Target `BaseAudioBridge` and client `AudioManager` as in the `LiveKitAudioBridge` row; Adapter `SFUAudioBridge`; Adaptee `AudioBroker` (field `broker`, created per join); translation: `setInputStream(stream)` → `broker.setLocalStream(stream)`, `sendDtmf(tones)` → `broker.dtmf(tones)`, `exitAudio()` → `broker.stop()`, `joinAudio(options, callback)` → options moved into the broker constructor, broker events wired to Target callback statuses, then the parameterless `broker.joinAudio()`. Caveat: the incompatibility is project-made (`AudioBroker`'s only importer is this bridge) and the translation is thin | adapter: `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:73`; adaptee: `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:89`, `:424-428`; adaptee type: `bigbluebutton-html5/imports/ui/services/bbb-webrtc-sfu/audio-broker.js:11`, `:45`; translation: `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:134-137`, `:459-462`, `:547-558`, `:430-445`; creation: `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:399`, `:436` | confirmed | no | [adapter-SFUAudioBridge.puml](../diagrams/design-patterns/adapter-SFUAudioBridge.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/adapter-SFUAudioBridge.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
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
