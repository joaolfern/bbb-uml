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

---

# Audit — Observer, full-search rows (2026-12-06)

Second independent audit, after the full search of 2026-12-05 (OF1–OF7), with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-observer](../.claude/skills/detect-observer/SKILL.md). Run by session `db11cea9-0db8-400e-9749-238ba62709b9` (main session claude-opus-5-5, account 1), which did not produce the Observer rows. 9 fresh subagents (`general-purpose`, model `opus` requested; actual model claude-opus-5-5 for all 9), each given only its row verbatim, the skill path and read access to `bbb-source/`. Dispatch prompts: [prompts/2026-12-06_15-57_cor-final-week-handoff/agents/](../prompts/2026-12-06_15-57_cor-final-week-handoff/agents/) (`02_2026-12-06_16-43-2*_dispatch-audit-observer-*`).

## Date
2026-12-06

## Sampling
- Always included: Findings row 1 `ObservableStorage` (`Presented: yes`, `confirmed`, with its diagram) and Findings row 3 `TimerSingleton` (`confirmed`).
- Remaining Findings rows: 3 (`MessageDistributor` bbb-common-web, `useBreakoutExitObserver`, ESL `Client`, all `probable`), numbered 1–3 in table order. Fewer than or equal to 3, so all were taken; command run for the record:
  `python3 -c "import random; random.seed('observer-2026-12-06'); print(sorted(random.sample(range(1, 3+1), 3)))"` → `[1, 2, 3]`
- Rejected Candidates: 48 rows, numbered 1–48 in table order:
  `python3 -c "import random; random.seed('observer-2026-12-06'); print(sorted(random.sample(range(1, 48+1), 3)))"` → `[1, 30, 32]` (`MessageDistributor` bbb-common-message; `RetransmitSubscriptionStartMessages`; `StartRedisListener` dispatch).
- No selected row groups several classes.

## Citation check
`python3 scripts/check_citations.py findings/observer.md diagrams/design-patterns/observer-ObservableStorage.puml` → `0 problem(s)`. `python3 scripts/lint_puml.py diagrams/design-patterns/observer-ObservableStorage.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| F1 | `ObservableStorage` | Findings (presented) | holds | Subject with per-key callback sets, attach with immediate call, detach, notify loops after `setItem`/`removeItem`; only registration sites `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:46`, `:48` (grep re-run); 32 `useStorageKey` call sites in 23 files; three observers of `audioModalIsOpen` react differently. Single callback body disclosed in the row. | `bigbluebutton-html5/imports/ui/services/storage/observable.ts:9`, `:21-27`, `:30-33`, `:77-82`; `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:43-50` |
| F1 diagram | `observer-ObservableStorage.puml` | Diagram | holds | Every element and arrow has an evidence comment and matches the code: association `observers` → callback type, «create» by `useStorageKey`, writers and the three subscribers of `audioModalIsOpen` (exactly these three, grep). | `bigbluebutton-html5/imports/ui/services/storage/hooks.ts:42-46`; `bigbluebutton-html5/imports/ui/components/audio/container.jsx:199`; `bigbluebutton-html5/imports/ui/components/webcam/component.tsx:446` |
| F3 | `TimerSingleton` | Findings | holds | Set of listeners, `subscribe` with immediate call and returned unsubscribe closure, private `notify` loop called after `updateTimerInfo` and every second; 4 `useTimer` callers classified correctly. Wording nit (not a reason problem): the indicator pauses music/alarm on a tick only when `timeRef.current` is null. | `bigbluebutton-html5/imports/ui/core/singletons/timer.ts:11`, `:17-28`, `:31-34`, `:109-115`; `bigbluebutton-html5/imports/ui/components/timer/indicator/component.tsx:101-106` |
| Remaining 1 | `MessageDistributor` (bbb-common-web) | Findings | holds | `probable` fits: no detach; the only attach is a setter replacing the whole set, called by Spring; two observers react differently. | `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/MessageDistributor.java:11-13`, `:22-26`; `bbb-common-web/src/main/java/org/bigbluebutton/web/services/KeepAliveService.java:157-161` |
| Remaining 2 | `useBreakoutExitObserver` | Findings | holds | `probable` fits: one registered observer (`rejoinAudio`), `addOneTimeCallback` never called (also `resetCallbacks` never called). | `bigbluebutton-html5/imports/ui/components/breakout-join-confirmation/breakout-join-confirmation-graphql/hooks.ts:15-22`, `:36`; `bigbluebutton-html5/imports/ui/components/breakout-join-confirmation/breakout-join-confirmation-graphql/component.tsx:272`, `:274` |
| Remaining 3 | ESL `Client` | Findings | holds | `probable` fits: no detach method in `Client`; one BBB registration. Wording nit: `ConnectionManager` is the registering client; the observer is `ESLEventListener`. | `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:58`, `:87-91`, `:452`; `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:69-70` |
| Rejected 1 | `MessageDistributor` (bbb-common-message) | Rejected Candidates | holds | Dead code: no `MessageHandler` implementor, nothing outside the package references it (grep re-run); the Spring bean is the bbb-common-web class. | `bbb-common-message/src/main/java/org/bigbluebutton/common2/redis/pubsub/MessageDistributor.java:7`, `:20-24`; `bigbluebutton-web/grails-app/conf/spring/bbb-redis-messaging.xml:44-45` |
| Rejected 30 | `RetransmitSubscriptionStartMessages` | Rejected Candidates | holds | Free function replaying stored subscription requests to one fixed channel; nothing notified. Minor: the collection is declared in `common/types.go`, not in the cited file. | `bbb-graphql-middleware/internal/hasura/retransmiter/retransmiter.go:13`, `:35-37`; `bbb-graphql-middleware/internal/common/types.go:52` |
| Rejected 32 | `StartRedisListener` dispatch | Rejected Candidates | holds | Fixed if-chain on message name over go-redis `Subscribe`; no observer collection. Minor: the chain spans `:84-176`, the cited range is part of it. | `bbb-graphql-middleware/internal/websrv/rediscli.go:50`, `:84-176` |

Each result was checked in the main session by opening at least one cited location (observable `:77-82`, `lint_puml.py`, timer indicator `:101-106`, bbb-common-web distributor setter `:11-13`, hook grep, ESL client attach/detach grep, `common2.redis.pubsub` grep, retransmiter `:35-37`, Redis listener `:84-86`).

## Summary
9 audited (8 rows + 1 diagram): 9 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows.

Optional wording fixes for the user (not applied): F3 indicator "pauses music/alarm on ticks" → "when no time is set"; ESL `Client` row "BBB code registers exactly one observer (`ConnectionManager`)" → "(`ESLEventListener`, registered by `ConnectionManager`)"; rejected 32 evidence range `:84-176`.


---

# Audit — Observer, diagrams of the confirmed rows (2026-12-09)

Independent audit of the diagram part of the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [detect-observer](../.claude/skills/detect-observer/SKILL.md). Run by session `363268f5-9067-407c-8938-e6cd0c6efc04` (main session claude-opus-5-5, account 1), which did not draw these diagrams (they were drawn in the session of [handoff 2026-12-09_21-39](../plans/handoffs/2026-12-09_21-39_diagram-every-confirmed-finding.md)). One fresh `general-purpose` subagent per diagram (model `opus` requested; recorded as `opus` in `session.md`), given only an instructions file holding the findings row verbatim, the `.puml` path, the detection-skill path and read access to `bbb-source/` (told not to read findings/, the log, prompts/, plans/ or other diagrams). Dispatch prompts: [../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/](../prompts/2026-12-09_21-48_diagram-findings-audit-handoff/agents/) (`01_2026-12-09_21-50-37_dispatch-audit-<diagram>-<agentId>.md`, each with the instructions file inlined); reports: `01_*_report-<agentId>.md` in the same folder. Each result was checked by the main session by opening at least one cited location.

## Date and sampling
2026-12-09. No random draw: the task covers all 1 diagram(s) added on 2026-12-09 for `confirmed` rows. The rows themselves are not re-audited here (see the earlier sections of this file). Nothing was fixed in this session.

## Citation check
`python3 scripts/check_citations.py findings/observer.md diagrams/design-patterns/observer-*.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| `TimerSingleton` | `observer-TimerSingleton.puml` | Diagram | reason-imprecise | `Set<TimerListener>`, subscribe/detach closure, notify after state change, the callback realization and «create» from `useTimer`, and the 4 `useTimer` callers (the user-list container correctly not an observer) verified. `timer : Partial<TimerData>` drops `\| undefined`. Minor: a `' kind:` comment sits between each arrow's evidence comment and the arrow. | `bigbluebutton-html5/imports/ui/core/singletons/timer.ts:7`, `:11`, `:17-34`, `:109-115`; `bigbluebutton-html5/imports/ui/core/hooks/useTimer.ts:33-37` |

## Summary
1 audited (1 diagram): 0 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows. The Observer verdict holds.

## Proposed fixes (applied 2026-12-09)
**Applied:** all proposed fixes applied 2026-12-09 (account 1, session `ea26533b`, claude-opus-5-5): `- timer : Partial<TimerData> | undefined`; each arrow's `' evidence:` line now sits directly above it (after its `' kind:` line).

**Verified 2026-12-09** (account 1, session `58ff6264`, fresh `general-purpose` subagent on opus): both claims are in the diff and match the code (`bigbluebutton-html5/imports/ui/core/singletons/timer.ts:7`); 11 correct, 0 evidence-invalid, 1 imprecise, not fixed: the unchanged client name `TimerPanelContaier` is misspelled in the rendered diagram. Nothing fixed.

- `observer-TimerSingleton.puml`: `- timer : Partial<TimerData> | undefined`; optionally put each `' evidence:` line directly above its arrow (after the `' kind:` line).

## Snippet audit 2026-12-09
Plan step 6 of [plans/2026-12-09-system-wide-snippets.md](../plans/2026-12-09-system-wide-snippets.md). Auditor: fresh `general-purpose` agent, model opus (requested), account 2, dispatched from main session claude-opus-5-5, which did not produce the snippets; dispatch and report in `prompts/2026-12-09_23-29_system-wide-snippets-steps-0-5/agents/` (`*-af1765893b24a65e7*`). The main session reopened `bigbluebutton-html5/imports/ui/components/breakout-join-confirmation/breakout-join-confirmation-graphql/hooks.ts:29` (only occurrence of `resetCallbacks`), `bigbluebutton-html5/imports/ui/components/timer/indicator/component.tsx:100-105`, `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/example/ExampleClient.java:28`, `:67-70` and `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:57-60`.

Checker: `python3 scripts/check_snippets.py` on the 4 files → 0 errors, 0 warnings.

| Snippet | Tier | Verdict | Reason | Evidence |
|---|---|---|---|---|
| [observer-Client.md](snippets/observer-Client.md) | 2 (probable) | holds | All participants shown; no detach operation; BBB attaches one listener only, so probable fits. Demo registration was uncited. | `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:70`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/example/ExampleClient.java:28`, `:67-70` |
| [observer-MessageDistributor.md](snippets/observer-MessageDistributor.md) | 2 (probable) | holds | Setter-only attach, notify loop, trigger reaches the Subject; observers react differently. Part 3 skips the hop `processMessage` → `notifyListeners` (optional, not applied). | `bbb-common-web/src/main/java/org/bigbluebutton/api/messaging/ReceivedMessageHandler.java:57-60` |
| [observer-TimerSingleton.md](snippets/observer-TimerSingleton.md) | 1 | holds | All 8 drawn participants in a part, flow and detach correct. Row credited the music/alarm pause to `TimerIndicatorContainer`; it is in `TimerIndicator` (the triage's wording fix had not been applied). | `bigbluebutton-html5/imports/ui/components/timer/indicator/component.tsx:100-105` |
| [observer-useBreakoutExitObserver.md](snippets/observer-useBreakoutExitObserver.md) | 2 (probable) | reason-imprecise | Claim stands, but `resetCallbacks` (listed as a detach) is never called either; row and part 3 did not say so. | `bigbluebutton-html5/imports/ui/components/breakout-join-confirmation/breakout-join-confirmation-graphql/hooks.ts:29-31` |

Open points: none from the handoff; agrees with the earlier triage (ESL `Client`, one of three loops cited is enough).

Applied: `TimerSingleton` row wording + `indicator/component.tsx:100-105`; `useBreakoutExitObserver` row ("`addOneTimeCallback` and `resetCallbacks` are never called") and snippet part 3 description; `Client` row demo registration citation. No confidence change.

Summary: 4 snippets audited: 3 holds, 1 reason-imprecise, 0 evidence-invalid, 0 verdict-wrong.
