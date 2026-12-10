# Audit — State

Independent audits of [state.md](state.md). First audit: 2026-12-07.

---

# Audit — State, full-search rows (2026-12-07)

Independent audit with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-state](../.claude/skills/detect-state/SKILL.md). Run by session `db11cea9-0db8-400e-9749-238ba62709b9` (main session claude-opus-5-5, account 1), which did not produce these rows. Fresh subagents (`general-purpose`, model `opus` requested; actual model claude-opus-5-5 for all), each given only a file holding its row verbatim, the skill path and read access to `bbb-source/` (the row file content is inlined in each dispatch record). Dispatch prompts: [prompts/2026-12-06_15-57_cor-final-week-handoff/agents/](../prompts/2026-12-06_15-57_cor-final-week-handoff/agents/) (`03_2026-12-07_06-3*_dispatch-audit-state-*`). Grouped rows: the auditor checked the first class named.

## Date
2026-12-07 (sampling seed dated 2026-12-06, the day the audits were planned).

## Sampling
- Always included: no Findings row is `Presented: yes` or `confirmed`; the presented example is the rejected `AudioManager.bridge` (Rejected Candidates row 2), included with its diagram.
- Remaining Findings rows: 1 (tldraw), taken: `python3 -c "import random; random.seed('state-2026-12-06'); print(sorted(random.sample(range(1, 1+1), 1)))"` → `[1]`.
- Rejected Candidates: 53 rows: `python3 -c "import random; random.seed('state-2026-12-06'); print(sorted(random.sample(range(1, 53+1), 3)))"` → `[32, 42, 52]`.
- No selected row groups several classes.

## Citation check
`python3 scripts/check_citations.py findings/state.md diagrams/design-patterns/state-rejected-AudioManager.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F1 | tldraw tool state chart | Findings | holds | `hypothesis` and the framework-imposed label fit: two project states extend `StateNode`, one transitions itself; Context, state field and delegation are in `@bigbluebutton/tldraw`, absent from the repository. | `bigbluebutton-html5/imports/ui/components/whiteboard/custom-tools/delete-selected-items/component.ts:3`, `:7`; `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:105`; `bigbluebutton-html5/package.json:56` |
| P2 | `AudioManager.bridge` | Rejected Candidates (presented rejected example) | holds | Strategy, not State: bridges chosen once from configuration (load-once guard, only assignments at `:436-441`), the context branches on `isListenOnly` itself. Nuance: legacy default settings can make the two slots hold different instances; still chosen once. | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:387-391`, `:436-441`, `:786`, `:1227-1228` |
| P2 diagram | `state-rejected-AudioManager.puml` | Diagram | reason-imprecise | Structure right, but: `isListenOnly` drawn private although it is a public accessor read by clients; `BaseAudioBridge` drawn `abstract` though it is abstract only by convention; a comment mentions a note that the diagram does not have, and two evidence comments sit after the arrow they describe. | `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:94`, `:464-476`; `bigbluebutton-html5/imports/ui/components/audio/service.js:229`; `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9` |
| Rejected 32 | `WebRtcPeer.mode` | Rejected Candidates | holds | Plain string set once in the constructor by the caller and read by `switch`/`if`; no behaviour object. | `bigbluebutton-html5/imports/ui/services/webrtc-base/peer.js:12`, `:48`, `:371` |
| Rejected 42 | export pipeline phases (`WorkerStarter`) | Rejected Candidates | holds | One field (`workerData`), a string enum and one method per phase; each phase starts a new `WorkerStarter`: a pipeline, not a transition. | `bbb-export-annotations/lib/utils/worker-starter.js:5-9`, `:34-40`; `bbb-export-annotations/workers/collector.js:123-124` |
| Rejected 52 | EDL `record` flag | Rejected Candidates | holds | Local Boolean toggled in a `case` and read by `if`/ternary. | `record-and-playback/core/lib/recordandplayback/generators/events.rb:982`, `:1051-1052`, `:1055-1059` |

Each result was checked in the main session by opening at least one cited location.

## Summary
6 audited (5 rows + 1 diagram): 5 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows

Optional fixes for the user (not applied): in `state-rejected-AudioManager.puml`, draw `isListenOnly` as public (or as a property), mark `BaseAudioBridge` abstract only by convention (or drop `abstract`), remove the stale "note" comment and move the two orphaned evidence comments above their elements.

## Snippet audit 2026-12-09
Plan step 6 of [plans/2026-12-09-system-wide-snippets.md](../plans/2026-12-09-system-wide-snippets.md). Auditor: fresh `general-purpose` agent, model opus (requested), account 2, dispatched from main session claude-opus-5-5, which did not produce the snippets; dispatch and report in `prompts/2026-12-09_23-29_system-wide-snippets-steps-0-5/agents/` (`*-a46420cb15655fc41*`). The main session reopened the cited locations (`bigbluebutton-html5/imports/ui/core/initial-values/meetingClientSettings.ts:856`, `:887`; `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:1374-1376`, `:1744-1755`).

Checker: `python3 scripts/check_snippets.py findings/snippets/state-Editor.md` → 1 file, 0 errors, 0 warnings.

| Snippet | Tier | Verdict | Reason | Evidence |
|---|---|---|---|---|
| [state-Editor.md](snippets/state-Editor.md) | 2 (hypothesis) | holds | All five parts verbatim, every participant covered in flow order (dependency → registration → client → states); Context, state field and delegation are in `@bigbluebutton/tldraw`, not in the repository, so hypothesis + framework-imposed fits. A further client switches tools without branching on the current one. | `bigbluebutton-html5/package.json:56`; `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:1375-1376`; `bigbluebutton-html5/imports/ui/components/whiteboard/custom-tools/delete-selected-items/component.ts:7` |

Open point (is `DeleteSelectedItemsTool`'s transition dormant?): partly disagreed with the triage. The toolbar does not enter the state (`whiteboard/component.jsx:263-277`), but `setCurrentTool` accepts a configured or saved tool id checked against lists that contain `delete-selected-items` (`imports/ui/core/initial-values/meetingClientSettings.ts:856`, `:887`; `whiteboard/component.jsx:1744-1755`): rarely used, not dormant. No confidence change.

Applied: triage note in `findings/state.md` reworded; `:1376` added to the row's client transitions.

Summary: 1 snippet audited: 1 holds, 0 reason-imprecise, 0 evidence-invalid, 0 verdict-wrong.
