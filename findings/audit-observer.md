# Audit — Observer

Independent audit of [observer.md](observer.md) with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-observer](../.claude/skills/detect-observer/SKILL.md). Each row and the presented diagram were checked by their own fresh subagent; dispatch prompts are in [prompts/2026-10-23_11-30_observer-audit/agents/](../prompts/2026-10-23_11-30_observer-audit/agents/).

## Date
2026-10-23

## Sampling
- Always included: Findings row 1, `ObservableStorage` (bigbluebutton-html5). It is `Presented: yes` and `confirmed`, and its diagram [observer-ObservableStorage.puml](../diagrams/design-patterns/observer-ObservableStorage.puml) was audited too.
- Remaining Findings rows: 1 (`MessageDistributor` (bbb-common-web), `probable`). Fewer than 3, so it was taken; the command was run anyway for the record:
  `python3 -c "import random; random.seed('observer-2026-10-23'); print(sorted(random.sample(range(1, 1+1), 1)))"` → `[1]`
- Rejected Candidates: 0 rows; none to sample.
- No selected row groups several classes.

## Citation check
`python3 scripts/check_citations.py findings/observer.md diagrams/design-patterns/observer-ObservableStorage.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| 1 | `ObservableStorage` (bigbluebutton-html5) | Findings | holds | Subject with one callback `Set` per key, attach `registerObserver`, detach `revokeObserver`; `setItem` writes to the storage and then loops the key's observers, and `removeItem` does the same with `null`. No reject rule applies: a collection, not a single slot; no broker; the list and the loop are project code, React only supplies `setState`. `useStorageKey` registers its `setValue` closure in a `useEffect` and revokes it in the cleanup. Writers (`true` / `false` on unmount) and the three observers' different reactions match the code. The count of 32 `useStorageKey` call sites in 23 files was reproduced. Optional refinements, none an error: `registerObserver` also calls the new observer once with the current value; `clear()` is a third notify path through `removeItem`; the hook also revokes and re-registers when `source` or `key` changes, not only on unmount. | `bigbluebutton-html5/imports/ui/services/storage/observable.ts:9`, `:21-27`, `:30-33`, `:77-82`, `:85-93`, `:96-100`; `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:42-50`; `bigbluebutton-html5/imports/ui/components/audio/container.jsx:199`; `bigbluebutton-html5/imports/ui/components/audio/audio-modal/component.jsx:704-709` |
| 2 | `MessageDistributor` (bbb-common-web) | Findings | holds | `Set<MessageListener>` with a `notifyListeners` loop over `MessageListener.handle`. The only attach is `setMessageListeners`, which replaces the whole set; there is no detach, and no code outside the Spring XML calls the setter (the same-named method in bbb-common-message belongs to a different class). `MeetingService` queues every message while `KeepAliveService` acts only on `KeepAliveReply`, so the observers react differently. Spring injects `{meetingService, keepAliveService}`. `ReceivedMessageHandler`'s worker takes queued messages and calls `notifyListeners`. `probable` matches the skill's rule for a missing detach. Optional context, not an error: the row could also cite the worker's `take()` (`bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:39-40`), and messages pass through an Akka event bus before `OldMessageReceivedGW` (`BbbWebApiGWApp.scala:75-78`). | `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:9`, `:11-13`, `:22-26`; `bbb-common-web/src/main/java/org/bigbluebutton/web/services/KeepAliveService.java:157-161`; `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:44-54`; `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:39-40`, `:57-60` |
| 1 | `observer-ObservableStorage.puml` | Diagram | reason-imprecise | Every element and arrow has an evidence comment, and the Subject, the callback interface, the `* ObserverFn` association, the writers, the registration dependency and the three subscribing components all match the code and the row. One element does not: the `<<ConcreteObserver>>` `useStorageKey` (`.puml:45-47`) carries only the hook's own signature `useStorageKey(key : string, ...) : StorageData`, while its realization of `ObserverFn` (`.puml:74`) cites the inner closure `(newValue: StorageData) => { setValue(newValue); }`. The row also names the concrete observer as that closure. As drawn, the realizing element lacks the operation it realizes. Possible fixes: add the closure's operation (e.g. `+ observer(newValue : StorageData) : void`, evidence `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:43`) or draw the closure as its own element that the hook creates. Minor, not a failure: `getItem` (`.puml:32`) is not mentioned in the row, although it plays the GetState role (`bigbluebutton-html5/imports/ui/services/storage/observable.ts:26`, `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:41`). | `diagrams/design-patterns/observer-ObservableStorage.puml:45-47`, `:72-74`; `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:21`, `:43-45`, `:51` |

## Summary
3 audited: 2 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows. Each subagent result was accepted after I re-opened its cited code.

Optional fixes for the user (not applied; neither the findings file nor the diagram was edited):
- Diagram: give the `useStorageKey` ConcreteObserver the closure's callback operation, or draw the closure as its own element, so that the realization of `ObserverFn` is backed by the element that realizes it.
- Row 1: mention `getItem` (drawn in the diagram), the immediate call in `registerObserver` (`bigbluebutton-html5/imports/ui/services/storage/observable.ts:25-27`), and re-registration on `source`/`key` change (`bigbluebutton-html5/imports/ui/services/storage/hooks.ts:50`).
- Row 2: optionally add `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:39-40` to the trigger evidence.
