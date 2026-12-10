- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram observer-TimerSingleton.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/observer-TimerSingleton.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Observer (GoF; deliberate, project-owned; observers register from a React hook) | `TimerSingleton` (bigbluebutton-html5) | Subject `TimerSingleton` (state `timer`, `timeOffset`; collection `Set<TimerListener> listeners`); attach `subscribe`, which also calls the new listener at once; detach: the closure `subscribe` returns (deletes the listener, stops counting when none remain); notify: private `notify()` computes `timePassed` and calls every listener in a `forEach` loop; called by `updateTimerInfo` right after it stores the new timer, and every second while the timer runs. Observer: named callback type `TimerListener = (timePassed: number) => void`. Concrete observer: the callback `useTimer` registers (`setTimePassed`) when `enableNotifications` is true (default), returned as the effect cleanup. Registering components, each reacting differently: `TimerPanelContaier` (renders the countdown in the sidebar), `TimerIndicatorContainer` (renders the time and pauses music/alarm on ticks), `TimerHookContainer` (forwards the data to plugins via a `window` CustomEvent). State changer: `useTimer` with `isIndicator: true` (only `TimerIndicatorContainer`), fed by the GraphQL `GET_TIMER` subscription. Not an observer: the user-list `TimerContainer` (`enableNotifications: false`). Same caveat as `ObservableStorage`: one callback body; the reactions differ in the registering components. The module exports one instance (language idiom, not a separate Singleton finding). Found by the full search (OF4), screened rank 3. | Subject `bigbluebutton-html5/imports/ui/core/singletons/timer.ts:6`, `:7`, `:9`, collection `:11`; attach `:17-20`; detach `:21-28`; notify `:82`, loop `:109-115`; state change → notify `:31-34`; Observer type `:4`; instance `:119`; registration `bigbluebutton-html5/imports/ui/core/hooks/useTimer.ts:33-38`, defaults `:9-12`; state changer `bigbluebutton-html5/imports/ui/core/hooks/useTimer.ts:25-31`; observers `bigbluebutton-html5/imports/ui/components/timer/panel/component.tsx:379`, `bigbluebutton-html5/imports/ui/components/timer/indicator/component.tsx:156`, `bigbluebutton-html5/imports/ui/components/plugins-engine/data-consumption/domain/timer/hook-manager.tsx:14`; non-observer `bigbluebutton-html5/imports/ui/components/user-list/user-list-content/timer/container.jsx:16` | confirmed | no | [observer-TimerSingleton.puml](../diagrams/design-patterns/observer-TimerSingleton.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/observer-TimerSingleton.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
- The detection skill: `/home/joaolfern/dev/bbb-uml/.claude/skills/detect-observer/SKILL.md`. Read it first.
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
