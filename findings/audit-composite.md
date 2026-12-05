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
