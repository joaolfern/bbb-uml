# Audit — Composite

Independent audit of [composite.md](composite.md) with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-composite](../.claude/skills/detect-composite/SKILL.md). Each row was checked by its own fresh subagent; dispatch prompts are in [prompts/2026-10-23_10-50_composite-audit/agents/](../prompts/2026-10-23_10-50_composite-audit/agents/).

## Date
2026-10-23

## Sampling
- Findings: 0 rows. No `Presented: yes` row, no `confirmed` row, so there were no rows to always include and no diagram to audit.
- Rejected Candidates: 8 rows, numbered 1-8 in file order. Selected 3:
  `python3 -c "import random; random.seed('composite-2026-10-23'); print(sorted(random.sample(range(1, 9), 3)))"` → `[3, 4, 6]`
  - 3: `MessageDistributor` (bbb-common-web)
  - 4: `MessageDistributor` (bbb-common-message)
  - 6: whiteboard group shapes (bigbluebutton-html5)
- No selected row groups several classes.

## Citation check
`python3 scripts/check_citations.py findings/composite.md` → `0 problem(s)`. There is no presented row, so no diagram was passed.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| 3 | `MessageDistributor` (bbb-common-web) | Rejected Candidates | holds | Plain class with no supertype. It holds `Set<MessageListener>` and loops `listener.handle(message)` in `notifyListeners`, which is not a `MessageListener` operation, so distributors cannot nest (skill reject rule: container holds a different type than itself). The only implementers, `MeetingService` and `KeepAliveService`, hold no listeners. `KeepAliveService.handle` does the work itself. The Spring config wires a flat set of two services. All 5 citations show what the row claims. | `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:7`, `:9`, `:22-25`; `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageListener.java:23-24`; `bbb-common-web/src/main/java/org/bigbluebutton/web/services/KeepAliveService.java:157-162`; `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:49-54` |
| 4 | `MessageDistributor` (bbb-common-message) | Rejected Candidates | holds | Plain class with no supertype. It holds `Set<MessageHandler>` and loops `listener.handleMessage(...)` in `notifyListeners`, so it cannot be an element of its own set. No class in the repo implements `common2.redis.pubsub.MessageHandler`, so no Leaf or nested handler exists either. Minor wording ambiguity, not an error: "Same as the bbb-common-web class: holds `Set<MessageHandler>`" can be read as saying the bbb-common-web class holds `MessageHandler` (it holds `MessageListener`). Status note for the findings file: the subagent found no Spring wiring for this class, so it may be dormant. | `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageDistributor.java:5`, `:7`, `:20-23`; `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageHandler.java:21-22` |
| 6 | whiteboard group shapes (bigbluebutton-html5) | Rejected Candidates | holds | Framework-imposed rejection confirmed: there is no `ShapeUtil` subclass under `bigbluebutton-html5/imports`. `<Tldraw>` gets `tools` and `overrides` but no `shapeUtils`. The only BBB classes extending tldraw types are tools (`StateNode`). `'frame'` is the library's built-in type, referred to by name only. The subagent returned `reason-imprecise`, saying "no `'group'` match" is false because of `role="group"` (`bigbluebutton-html5/imports/ui/components/video-preview/virtual-background/component.jsx:450`) and the icon key `group:` (`bigbluebutton-html5/imports/ui/components/whiteboard/service.js:351`). Overridden on re-check: neither hit is the single-quoted literal (`grep -rn "'group'" bigbluebutton-html5/imports` → 0 matches) and neither is a shape. Weak point, not a failure: the only citation (`bigbluebutton-html5/package.json:56`) proves the dependency but not that BBB has no shape class. `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:2512-2519` would support that part. | `bigbluebutton-html5/package.json:56`; `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:2512-2519`; `bigbluebutton-html5/imports/ui/components/whiteboard/hooks.js:138`; `bigbluebutton-html5/imports/ui/components/whiteboard/custom-tools/delete-selected-items/component.ts:3` |

No diagram row: composite.md has no presented example and no diagram.

## Summary
3 audited: 3 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows. One subagent result (row 6, `reason-imprecise`) was overridden after re-checking the code.

Optional wording fixes for the user (not applied; the findings file was not edited):
- Row 4: "Same reason as the bbb-common-web class" instead of "Same as the bbb-common-web class".
- Row 6: add `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:2512-2519` (no `shapeUtils` passed) to the evidence.


---

# Audit — Composite, full-search rows (2026-12-07)

Independent audit with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-composite](../.claude/skills/detect-composite/SKILL.md). Run by session `db11cea9-0db8-400e-9749-238ba62709b9` (main session claude-opus-5-5, account 1), which did not produce these rows. Fresh subagents (`general-purpose`, model `opus` requested; actual model claude-opus-5-5 for all), each given only a file holding its row verbatim, the skill path and read access to `bbb-source/` (the row file content is inlined in each dispatch record). Dispatch prompts: [prompts/2026-12-06_15-57_cor-final-week-handoff/agents/](../prompts/2026-12-06_15-57_cor-final-week-handoff/agents/) (`03_2026-12-07_06-3*_dispatch-audit-composite-*`). Grouped rows: the auditor checked the first class named.

## Date
2026-12-07 (sampling seed dated 2026-12-06, the day the audits were planned).

## Sampling
- Always included: no Findings rows exist; the presented example is the rejected `Frame` (Rejected Candidates row 1), included with its diagram.
- Remaining Findings rows: none.
- Rejected Candidates: 57 rows: `python3 -c "import random; random.seed('composite-2026-12-06'); print(sorted(random.sample(range(1, 57+1), 3)))"` → `[25, 35, 43]`.
- Grouped: rejected rows 25 and 35.

## Citation check
`python3 scripts/check_citations.py findings/composite.md diagrams/design-patterns/composite-rejected-Frame.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| P1 | `Frame` | Rejected Candidates (presented rejected example) | holds | Children are raw annotation JSON, not `Shape`s; forwarding is a type `switch` in `overlayAnnotation`; `Frame.draw` does own work. Minor: label and clip-path lines are named but not cited. | `bbb-export-annotations/shapes/Frame.js:21`, `:83-85`; `bbb-export-annotations/workers/process.js:194`, `:265` |
| P1 diagram | `composite-rejected-Frame.puml` | Diagram | holds | Every element and arrow supported, including `children : Object[*]`, the «create» by the `frame` case and the back-dependency on `overlayAnnotation`. | `bbb-export-annotations/shapes/Frame.js:4`, `:12`; `bbb-export-annotations/workers/process.js:165` |
| Rejected 25 (grouped) | `throwErrorIfNotPresenterNorModerator` and permission checks | Rejected Candidates | holds | Standalone functions with no shared type; the combined check evaluates both conditions inline; no collection of checks. | `bbb-graphql-actions/src/imports/validation.ts:3`, `:9`, `:15-16` |
| Rejected 35 (grouped) | `RedirectValidator` family | Rejected Candidates | holds | Only `List<String>` collections; the base class does the validation itself; subclasses only override a hook. | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/BaseUrlRedirectValidator.java:21`, `:25-27`, `:32` |
| Rejected 43 | `PresentationPodManager` → `PresentationPod` | Rejected Candidates | holds | Plain case classes without a shared supertype; the manager holds pods, pods hold pages: no nesting of one type. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/models/PresentationPods.scala:86`, `:203`, `:260-262` |

Each result was checked in the main session by opening at least one cited location.

## Summary
5 audited (4 rows + 1 diagram): 5 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 2 grouped rows
