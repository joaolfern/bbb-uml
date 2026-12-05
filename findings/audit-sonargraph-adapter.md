# SonarGraph audit — Adapter `OutMessageGatewayImp`

- Date: 2026-10-28 (fresh session, not the one that wrote the manifest).
- Input folder: [sonargraph/2026-10-27/patterns/adapter-OutMessageGatewayImp/](../sonargraph/2026-10-27/patterns/adapter-OutMessageGatewayImp/manifest.md)
- Files read: `01-graph-in-OutMessageGateway.png`, `02-graph-out-OutMessageGatewayImp.png`, `03-deps-in-out-OutMessageGateway.png`, `04-deps-in-out-OutMessageGatewayImp.png`, `05-deps-in-out-OutEventBus2.png`, `manifest.md`; [adapter.md](adapter.md) (checklist A–D, section E); [sonargraph-session-2026-10-27.md](sonargraph-session-2026-10-27.md) (§2.3, §5 row); [adapter-OutMessageGatewayImp.puml](../diagrams/design-patterns/adapter-OutMessageGatewayImp.puml); [sonargraph/README.md](../sonargraph/README.md); [sonargraph/2026-10-27/session.md](../sonargraph/2026-10-27/session.md); CLAUDE.md diagram rules; [detect-adapter](../.claude/skills/detect-adapter/SKILL.md) (roles); source files `OutMessageGateway.scala`, `OutMessageGatewayImp.scala`, `OutEventBus2.scala`, `Boot.scala`, `RunningMeeting.scala`, `SystemConfiguration.scala`.
- Transcription: 3 blind subagents, one per table, given only the image path (dispatch prompts: `prompts/2026-10-28_08-48_sonargraph-audit-adapter/agents/2026-10-28_08-48-46_dispatch-transcribe-*.md`; this input had no hook-written `prompts/<stamp>/prompt.md`, so the folder holds `agents/` only). Each `.tsv` keeps a `pane` column; for Incoming rows the `to_scope` column holds the pane's "From scope" value (all `Core-JVM`). All rows were checked against the images in this session.
- Unlisted-edge rule: the project copy of the skill (`.claude/skills/audit-sonargraph/SKILL.md`): an edge in no checklist item is divergent only if it contradicts the pattern, otherwise `unlisted, no effect`.

Note: the manifest, section E, session plan §5 and `session.md` ("2 screenshots") cover only `01` and `02`. Files `03`–`05` are not referenced anywhere in the records.

## Step 1 — Transcription

| File | Pane | Header count | Rows | Complete |
|---|---|---|---|---|
| `03-deps-in-out-OutMessageGateway.tsv` | Incoming | 6 | 6 | yes |
| `03-deps-in-out-OutMessageGateway.tsv` | Outgoing | 2 | 2 | yes |
| `04-deps-in-out-OutMessageGatewayImp.tsv` | Incoming | 1 | 1 | yes |
| `04-deps-in-out-OutMessageGatewayImp.tsv` | Outgoing | 7 | 7 | yes |
| `05-deps-in-out-OutEventBus2.tsv` | Incoming | 2 | 2 | yes |
| `05-deps-in-out-OutEventBus2.tsv` | Outgoing | 19 | 19 | yes |

Core-JVM rows:
- `03` Incoming: `BigBlueButtonActor` (Aggregated 6), `GraphqlConnectionsActor` (Aggregated 6), `LearningDashboardActor` (Aggregated 5), `OutMessageGatewayImp` (**Implements** 1), `OutMsgRouter` (Aggregated 5), `RunningMeeting` (Aggregated 3). Outgoing: `CoreMsgs.scala` (Aggregated 2); external: `ScalaSignature`.
- `04` Incoming: `Boot.scala` (Aggregated 5). Outgoing: `CoreMsgs.scala` (Aggregated 2), `SystemConfiguration.scala` (Aggregated 2), `OutMessageGateway.scala` (**Implements** 1), `OutEventBus2.scala` (Aggregated 10); external: `Config`, `ScalaSignature`, `Statics`.
- `05` Incoming: `Boot.scala` (Aggregated 11), `OutMessageGatewayImp.scala` (Aggregated 10). Outgoing Core-JVM: `CoreMsgs.scala` (Aggregated 12) only; external rows include `EventBus` (**Implements** 1) and `LookupClassification` (Aggregated 6), both named by checklist item B6.

Graphs (read from the image):
- `01-graph-in-OutMessageGateway.png`: `OutMessageGateway.scala` (selected, level 2). Incoming from `BigBlueButtonActor.scala`, `OutMessageGatewayImp.scala`, `OutMsgRouter.scala`, `RunningMeeting.scala`, `GraphqlConnectionsActor.scala`, `LearningDashboardActor.scala` (level 3). Outgoing to `CoreMsgs.scala` (level 1). Same set as complete table `03`.
- `02-graph-out-OutMessageGatewayImp.png`: `OutMessageGatewayImp.scala` (selected, level 2), with a self-loop. Incoming from `Boot.scala` (level 3). Outgoing to `SystemConfiguration.scala`, `OutMessageGateway.scala`, `OutEventBus2.scala` (level 1). The graph omits the `CoreMsgs.scala` edge that complete table `04` shows (Aggregated 2), so `02` is filtered or cropped and cannot show absence on its own.

## Step 2 — Diagram against SonarGraph

| Arrow or edge | Result | Evidence | Explanation |
|---|---|---|---|
| `OutMsgRouter --> OutMessageGateway` (association) | kind-not-shown | `03` Incoming `OutMsgRouter.scala Aggregated 5`; `01` | The edge exists. `Aggregated` hides whether it is a field type. Code: constructor val `outGW: OutMessageGateway` at `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/OutMsgRouter.scala:6`. |
| `BigBlueButtonActor --> OutMessageGateway` | kind-not-shown | `03` `BigBlueButtonActor.scala Aggregated 6`; `01` | As above. Code: `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:39`. |
| `GraphqlConnectionsActor --> OutMessageGateway` | kind-not-shown | `03` `GraphqlConnectionsActor.scala Aggregated 6`; `01` | As above. Code: `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/GraphqlConnectionsActor.scala:49`. |
| `LearningDashboardActor --> OutMessageGateway` | kind-not-shown | `03` `LearningDashboardActor.scala Aggregated 5`; `01` | As above. Code: `akka-bbb-apps/src/main/scala/org/bigbluebutton/endpoint/redis/LearningDashboardActor.scala:140`. |
| `OutMessageGateway <\|.. OutMessageGatewayImp` | confirmed | `03` Incoming and `04` Outgoing: `Implements 1` | Realization shown with its kind. |
| `OutMessageGatewayImp --> "adaptee" OutEventBus2` (association) | kind-not-shown | `04` Outgoing `OutEventBus2.scala Aggregated 10`; `05` Incoming same; `02` | The edge exists. Field/parameter kind hidden. Code: constructor parameter `outBus2: OutEventBus2` at `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGatewayImp.scala:15`, used at `:20`, `:24`. |
| `OutMessageGatewayImp ..> BbbOutMessage : «create»` | kind-not-shown | `04` / `05` `OutEventBus2.scala Aggregated 10` | `BbbOutMessage` is declared in `OutEventBus2.scala` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/bus/OutEventBus2.scala:7`), so this edge is folded into the same file row. No `New` row or New-filtered graph. Code: `OutMessageGatewayImp.scala:20`, `:24`. |
| `EventBus <\|.. OutEventBus2` | confirmed | `05` Outgoing `EventBus Implements 1` (External [Java]) | External element drawn on the diagram, so the row counts. The kind matches. |
| `OutEventBus2 ..> BbbOutMessage` | not-verifiable | — | Both classes are in `OutEventBus2.scala` (`:7`, `:9-10`). Per-file counting puts this edge in the file's Internal pane (`05`: 47 elements, collapsed, not transcribed) or a self-loop on a graph of `OutEventBus2.scala`. Neither was captured. |
| `RunningMeeting ..> OutMessageGateway` | confirmed | `03` `RunningMeeting.scala Aggregated 3`; `01` | Plain dependency; the kind is not part of the claim. |
| `Boot ..> OutEventBus2 : «create», subscribe()` | kind-not-shown | `05` Incoming `Boot.scala Aggregated 11` | The edge exists. `New` is hidden by `Aggregated`. Code: `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:27` (`new`), `:48`, `:80-82`, `:84`, `:87` (`subscribe`). |
| `Boot ..> OutMessageGatewayImp : «create»` | kind-not-shown | `04` Incoming `Boot.scala Aggregated 5`; `02` | The edge exists; `New` is hidden. Code: `Boot.scala:30` `new OutMessageGatewayImp(outBus2)`. |
| `OutMessageGateway <\|.. OutMsgGWSeq` | out-of-scope | — | Test code (`akka-bbb-apps/src/test/...`), not in the model. |
| 2b: `OutMessageGateway → CoreMsgs.scala` | omitted-ok | `03` Outgoing `Aggregated 2`; `01` | Parameter type `BbbCommonEnvCoreMsg` of `send`/`record` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/OutMessageGateway.scala:3`, `:7`, `:9`; declared at `bbb-common-message/src/main/scala/org/bigbluebutton/common2/msgs/CoreMsgs.scala:33`). It is the message, not a participant; it is already shown as the operation parameter type. |
| 2b: `OutMessageGatewayImp → CoreMsgs.scala` | omitted-ok | `04` Outgoing `Aggregated 2` | Same parameter type (`OutMessageGatewayImp.scala:4`, `:19`, `:23`). |
| 2b: `OutEventBus2 → CoreMsgs.scala` | omitted-ok | `05` Outgoing `Aggregated 12` | Payload type of `BbbOutMessage` (`OutEventBus2.scala:5`, `:7`) and the actor send at `:20`. |
| 2b: `OutMessageGatewayImp → SystemConfiguration.scala` | omitted-ok | `04` Outgoing `Aggregated 2`; `02` | Mixin (`OutMessageGatewayImp.scala:17` `with SystemConfiguration`) that provides the two channel-name constants (`akka-bbb-apps/src/main/scala/org/bigbluebutton/SystemConfiguration.scala:32-33`). It is configuration, not one of the Target / Adapter / Adaptee / client roles (`.claude/skills/detect-adapter/SKILL.md:6`, `:11`). Caveat: `org.bigbluebutton.SystemConfiguration` also exists with the same FQN in `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/SystemConfiguration.scala`; the row shows no path, so which copy it resolves to cannot be read from `04` (session plan §2.3 caution). |
| 2b: `OutMessageGatewayImp` self-loop | omitted-ok | `02` | The companion `object`'s `apply` creates the class in the same file (`OutMessageGatewayImp.scala:7-11`). Under the `Name`/`Name$` rule this is one element. `apply` has no main-code caller: `Boot.scala:30` uses `new`. |

Not covered by any screenshot: the clients' outgoing tables (D2), `Boot.scala`'s outgoing table, and the Internal pane of `OutEventBus2.scala`.

## Step 3 — Records against SonarGraph

| Manifest row / item | Result | Evidence | Explanation |
|---|---|---|---|
| 1. `01` B1 convergent | holds | `01`; now also `03` Incoming (complete) | The 4 clients → `OutMessageGateway.scala`. |
| 2. `01` B2 convergent | overclaim | `01` | B2 reads "`OutMessageGatewayImp` → `OutMessageGateway` (implements)". A plain graph cannot show the `Implements` kind. Complete tables `03` / `04` now show `Implements 1`, so the outcome stays convergent once cited from them. |
| 3. `01` C4 convergent | holds | `01`; `03` Outgoing (complete, 2 rows) | The only Core-JVM outgoing row is `CoreMsgs.scala`; there is nothing in `core.bus`. The graph's filter state is not stated, so `03` is the evidence that shows the absence. |
| 4. `01` C3 (Target side) convergent | holds | `03` Incoming (complete) | No `OutEventBus2.scala` row. |
| 5. `01` D3, D4 expected exception | holds | `01`; `03` | 6 incoming files: 5 users of the Target (4 clients + `RunningMeeting`) and the adapter, as predicted. |
| 6. `02` C1 convergent | holds | `04` Incoming (complete, 1 row: `Boot.scala`) | `02` alone is filtered (it omits the `CoreMsgs.scala` edge), but `04` shows the absence. |
| 7. `02` B2, B3, B4, B5 convergent | overclaim | `02`; `04` | B3, B4 (folded into `OutEventBus2.scala`) and B5 hold. The B2 kind cannot come from the graph; `04` `Implements 1` now supports it. B5: see the FQN caveat in 2b. |
| 8. `02` B7 (`Boot` → adapter) convergent | holds | `02`; `04` Incoming `Boot.scala Aggregated 5` | This sub-item holds. The item-level outcome is listed under 3b (mismatch 2). |
| 9. `02` C3 (adapter side) convergent | holds | `04` Incoming (complete) | No `OutEventBus2.scala` row. |
| 10. B6 not checked | now-checkable | `05` Outgoing: `EventBus Implements 1`, `LookupClassification Aggregated 6` (External [Java]) | The item names these external elements, so the rows count → **convergent**. |
| 10. B7 (`Boot` → `OutEventBus2`) not checked | now-checkable | `05` Incoming `Boot.scala Aggregated 11` | → **convergent**. Together with row 8, B7 as a whole → **convergent**. |
| 10. C2 not checked | now-checkable | `05` Incoming (complete, 2 rows: `Boot.scala`, `OutMessageGatewayImp.scala`) | No B1 client → `OutEventBus2.scala` → **convergent**. |
| 10. D1 not checked | now-checkable | `05` Incoming `Boot.scala Aggregated 11` | The edge shows up as predicted → **expected exception**. `Aggregated` does not separate creation (`Boot.scala:27`) from the `subscribe` calls (`:48`, `:80-82`, `:84`, `:87`). The count of 11 exceeds a single creation and fits the source. |
| 10. D2 not checked | holds | — | Needs `BigBlueButtonActor.scala`'s outgoing table or graph; none was taken. `05` shows only that `BigBlueButtonActor` does not reach `OutEventBus2.scala`, which is consistent with D2's reason. |
| 11. D5 not checked | holds | `session.md`: test sources not loaded | |
| (no row) `OutMessageGateway → CoreMsgs.scala` | unlisted, no effect | `01`, `03` | Row 3 lists it only as "observed". It is the message parameter type (see 2b) and does not contradict the pattern. |
| (no row) `OutMessageGatewayImp → CoreMsgs.scala` | unlisted, no effect | `04` | Message parameter type (see 2b). |
| (no row) `OutEventBus2 → CoreMsgs.scala` | unlisted, no effect | `05` | Payload type of the bus event (see 2b). |
| (no row) `OutMessageGatewayImp` self-loop | unlisted, no effect | `02` | The manifest Notes explain it but give no outcome. Companion `apply` (see 2b). |
| (no row) files `03`–`05` | — | folder | Three complete table screenshots and their `.tsv` have no manifest row ("transcribed from screenshot"). |

**3b. Mismatches**
1. Files `03`–`05` are missing from the manifest, from section E's "Evidence files" (only `01`, `02`), from `session.md` (Contents: "2 screenshots") and from session plan §5. As a result, B6, B7 (`Boot` → `OutEventBus2`), C2 and D1 are still recorded as not checked.
2. B7: the manifest gives only sub-item outcomes (row 8 "convergent", row 10 "not checked"). Section E has "B7 (`Boot` → adapter) convergent". §5 counts B7 as "partially checked". Under the outcome rules the item outcome was partially checked; with `05` it is now convergent.
3. §5 row (8 / 1 / 0 / 2 / 5) and the log's Patterns Summary ("B6, C2 not checked") are stale. With `03`–`05` the counts become convergent 11 (B1–B7, C1–C4), partially checked 0, divergent 0, expected exception 3 (D1, D3, D4), not checked 2 (D2, D5), for a total of 16. The log's Next Steps item 8 still asks for the `OutEventBus2.scala` graph, which `05` now provides.
4. Unlisted edges are not recorded as such. Row 3 and the Notes mention `CoreMsgs.scala` and the self-loop without an `unlisted, no effect` outcome; `OutMessageGatewayImp → CoreMsgs.scala` and `OutEventBus2 → CoreMsgs.scala` are not mentioned at all.
5. File naming: `03` and `04` use the view `deps-in-out`, which is not in the README vocabulary. `05` is named `deps-in` but shows both the Incoming and Outgoing panes. The README `.tsv` format has no `pane` column; these transcriptions add one, as the Factory Method audit did.

## Summary

Diagram: 3 confirmed, 8 kind-not-shown, 1 not-verifiable, 1 out-of-scope, 0 missing, 0 kind-mismatch, 0 should-draw, 5 omitted-ok. Records: 9 holds, 2 overclaim, 4 now-checkable, 0 outcome-wrong, 0 evidence-invalid, 4 unlisted (no effect) not recorded, 5 mismatches.

## Proposed changes (not applied)
1. **Manifest:** add rows for `03`, `04`, `05` ("transcribed from screenshot", header counts complete). Outcomes: B6 convergent (`05`), B7 convergent (`04` + `05`, replacing the split sub-items), C2 convergent (`05`), D1 expected exception (`05`, with the note that `Aggregated` does not separate creation from `subscribe`). Also cite `03` / `04` as the complete evidence for B1, C1, C3, C4.
2. **Manifest rows 2 and 7:** cite `03` / `04` `Implements 1` for B2's kind instead of the graphs.
3. **Manifest:** shrink the "not checked" row to D2 only (D5 keeps its own row). Add `unlisted, no effect` rows for `OutMessageGateway → CoreMsgs.scala`, `OutMessageGatewayImp → CoreMsgs.scala`, `OutEventBus2 → CoreMsgs.scala` (message / payload type) and the `OutMessageGatewayImp` self-loop (companion `apply`).
4. **Section E (`adapter.md`):** add `03`–`05` to "Evidence files" and to the run description. Replace the "B6, B7 (`Boot` → `OutEventBus2`), C2, D1, D2 not checked" row with B6 / B7 / C2 convergent, D1 expected exception, D2 not checked. Add the unlisted rows. Optionally note the `SystemConfiguration` FQN homonym against B5. Update the checklist "Status" line.
5. **Session plan §5:** Adapter row → 11 / 0 / 0 / 3 / 2. Notes: B7 fully checked via `05`; drop "B7 partially checked".
6. **`sonargraph/2026-10-27/session.md`:** adapter Contents → "5 screenshots, 3 transcribed tables".
7. **File names:** either rename `05-deps-in-OutEventBus2.png` / `.tsv` to `05-deps-in-out-OutEventBus2.*`, or add `deps-in-out` to the README view vocabulary (and the `pane` column to the `.tsv` format). The same decision is open from the Factory Method audit. Done 2026-10-28: both, the files renamed with `git mv` and `deps-in-out` added to the README.
8. **Log:** update the Adapter line of the Patterns Summary (B6, C2 now convergent; D1 expected exception) and mark Next Steps item 8's optional `OutEventBus2.scala` request as done.
9. **Diagram:** no change required (0 missing, 0 kind-mismatch, 0 should-draw). The one not-verifiable arrow (`OutEventBus2 ..> BbbOutMessage`, same file) could only be checked from the Internal pane of `05`; this is optional.
