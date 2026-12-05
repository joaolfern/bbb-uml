# SonarGraph audit — Factory Method `ValidationService`

- Date: 2026-10-27 (fresh session, not the one that wrote the manifest).
- Input folder: [sonargraph/2026-10-27/patterns/factory-method-ValidationService/](../sonargraph/2026-10-27/patterns/factory-method-ValidationService/manifest.md)
- Files read: `01-graph-ValidationService.png`, `02-graph-new-ValidationService.png`, `03-deps-out-ValidationService-1.png`, `-2.png`, `04-deps-in-ValidationService.png`, `05-deps-in-out-Request.png`, `06-deps-in-out-RequestWithChecksum.png`, `07-deps-in-out-RequestWithSession.png`, `manifest.md`; [factory-method.md](factory-method.md) (checklist A–D, section E); [sonargraph-session-2026-10-27.md](sonargraph-session-2026-10-27.md) (§2.5, §5 row); [factory-method-ValidationService.puml](../diagrams/design-patterns/factory-method-ValidationService.puml); [sonargraph/README.md](../sonargraph/README.md); CLAUDE.md diagram rules.
- Transcription: 5 blind subagents, one per table, given only the image paths (dispatch prompts: `prompts/2026-10-27_22-29_sonargraph-audit-factory-method/agents/2026-10-27_22-30-22_dispatch-transcribe-*.md`). Each `.tsv` keeps a `pane` column; for Incoming rows the `to_scope` column holds the pane's "From scope" value (all `Core-JVM`).

Note: the manifest (written 21:48) predates the five table screenshots (22:10–22:19). Files `03`–`07` are not in the manifest, section E or the session plan.

## Step 1 — Transcription

| File | Pane | Header count | Rows | Complete |
|---|---|---|---|---|
| `03-deps-out-ValidationService.tsv` (parts `-1`, `-2`; no overlap) | Outgoing | 46 | 46 | yes |
| `03-deps-out-ValidationService.tsv` | Incoming | not in screenshot | 0 | — |
| `04-deps-in-ValidationService.tsv` | Incoming | 4 | 4 | yes |
| `04-deps-in-ValidationService.tsv` | Outgoing | not in screenshot | 0 | — |
| `05-deps-in-out-Request.tsv` | Incoming | 4 | 4 | yes |
| `05-deps-in-out-Request.tsv` | Outgoing | 5 | 5 | yes |
| `06-deps-in-out-RequestWithChecksum.tsv` | Incoming | 8 | 8 | yes |
| `06-deps-in-out-RequestWithChecksum.tsv` | Outgoing | 8 | 8 | yes |
| `07-deps-in-out-RequestWithSession.tsv` | Incoming | 6 | 6 | yes |
| `07-deps-in-out-RequestWithSession.tsv` | Outgoing | 5 | 5 | yes |

Core-JVM rows in `03` Outgoing: 18 (`Request`, the 14 concrete products, `GetChecksum`, `ChecksumValidationGroup`, `ParamsUtil`). No `Checksum.java` row, although `ValidationService.java:115` declares a local `Checksum checksum`.

Graphs (read from the image):
- `01-graph-ValidationService.png` (no filter): incoming to `ValidationService.java` from `GetChecksumValidator.java`, `ServiceUtils.java`, `BbbWebApiGWApp.scala`, `ApiController.groovy`; self-loop on `ValidationService.java`; outgoing to `CreateMeeting`, `EndMeeting`, `Feedback`, `GetJoinUrl`, `GuestWait`, `InsertDocument`, `JoinMeeting`, `LearningDashboard`, `MeetingInfo`, `MeetingRunning`, `Request`, `SendChatMessage`, `SignOut`, `SimpleRequest`, `Stuns`, `ChecksumValidationGroup`, `GetChecksum`, `ParamsUtil` (18 nodes, same set as `03`).
- `02-graph-new-ValidationService.png` ("New" filter): `ValidationService.java` → the 14 concrete products and `GetChecksum.java`; no other node.

## Step 2 — Diagram against SonarGraph

| Arrow or edge | Result | Evidence | Explanation |
|---|---|---|---|
| `ApiController --> ValidationService` (association) | kind-not-shown | `04` row `ApiController.groovy Aggregated 20`; `01` | Edge present in a complete table; `Aggregated` hides whether it is a field type. Code: field `ValidationService validationService` at `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:68`, call at `:2300`. |
| `ValidationServiceChecksumSpec --> ValidationService` | out-of-scope | — | Test code (`src/test`), not in the model. |
| `ContentTypeValidator ..> Request` | confirmed | `05` Incoming `ContentTypeValidator.java Aggregated 4` | Plain dependency; kind not part of the claim. |
| `ValidationService ..> Request` | confirmed | `03` `Request.java Aggregated 7`; `05` Incoming `ValidationService.java Aggregated 7`; `01` | Plain dependency. |
| `ValidationService ..> CreateMeeting : «create»` | confirmed | `02` ("New" filter); `03` row | |
| `ValidationService ..> JoinMeeting : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> MeetingRunning : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> EndMeeting : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> MeetingInfo : «create»` | confirmed | `02`; `03` | FQN not visible; D1 homonym `api.domain.MeetingInfo` is not imported by `ValidationService.java` (imports `:3-22`), so the row is the product. |
| `ValidationService ..> SimpleRequest : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> InsertDocument : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> SendChatMessage : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> GuestWait : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> Stuns : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> SignOut : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> LearningDashboard : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> GetJoinUrl : «create»` | confirmed | `02`; `03` | |
| `ValidationService ..> Feedback : «create»` | confirmed | `02`; `03` | |
| `RequestWithChecksum ..\|> Request` | confirmed | `05` Incoming and `06` Outgoing: `Implements 1` | |
| `RequestWithSession ..\|> Request` | confirmed | `05` Incoming and `07` Outgoing: `Implements 1` | |
| `CreateMeeting --\|> RequestWithChecksum` | kind-not-shown | `06` Incoming `Aggregated 2` | `Extends` hidden by `Aggregated`; code: `.../model/request/CreateMeeting.java:13` `extends RequestWithChecksum`. |
| `JoinMeeting --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `MeetingRunning --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `EndMeeting --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `MeetingInfo --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `SimpleRequest --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `InsertDocument --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `SendChatMessage --\|> RequestWithChecksum` | kind-not-shown | `06` `Aggregated 2` | as above |
| `GuestWait --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | code: `.../model/request/GuestWait.java:16` `extends RequestWithSession`. |
| `Stuns --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | as above |
| `SignOut --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | as above |
| `LearningDashboard --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | as above |
| `GetJoinUrl --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | as above |
| `Feedback --\|> RequestWithSession` | kind-not-shown | `07` `Aggregated 2` | as above |
| 2b: `ServiceUtils → ValidationService` | omitted-ok | `04` `Aggregated 3`; `01` | Static holder: field, setter, getter only (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/ServiceUtils.java:14`, `:19-20`); never calls `validate`/`initializeRequest`. Checklist D3. |
| 2b: `GetChecksumValidator → ValidationService` | omitted-ok | `04` `Aggregated 2`; `01` | Reads `getSecuritySalt()` / `getSupportedChecksumAlgorithms()` via `ServiceUtils` (`bbb-common-web/src/main/java/org/bigbluebutton/api/model/validator/GetChecksumValidator.java:22-23`); not a client of the factory method. |
| 2b: `BbbWebApiGWApp → ValidationService` | omitted-ok | `04` `Virtual Method Call 1`; `01` | Calls `isValidURL` only (`bbb-common-web/src/main/scala/org/bigbluebutton/api2/BbbWebApiGWApp.scala:324`). |
| 2b: `ValidationService → GetChecksum` | omitted-ok | `03` `Aggregated 2`; `02` | Checksum argument for the products, not a product (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:123`). Checklist D2. |
| 2b: `ValidationService → ChecksumValidationGroup` | omitted-ok | `03` `Aggregated 2` | Bean Validation group (`ValidationService.java:146`). |
| 2b: `ValidationService → ParamsUtil` | omitted-ok | `03` `Aggregated 2` | Parameter sanitizing (`ValidationService.java:189`). |
| 2b: `RequestWithChecksum → Checksum` | omitted-ok | `06` Outgoing `Aggregated 4` | Field and constructor parameter type (`bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/RequestWithChecksum.java:15`, `:19`); `Checksum` is not a participant. |
| 2b: `Request → RequestParameters` | omitted-ok | `05` Outgoing `Interface Bound [On Type] 1` | Type-parameter bound `P extends Enum<P> & RequestParameters` (`.../model/request/Request.java:7`); not a participant. |
| 2b: `RequestWithChecksum → RequestParameters` | omitted-ok | `06` `Interface Bound [On Type] 1` | Same bound (`RequestWithChecksum.java:12`). |
| 2b: `RequestWithSession → RequestParameters` | omitted-ok | `07` `Interface Bound [On Type] 1` | Same bound (`.../model/request/RequestWithSession.java:8`). |

Not covered by any screenshot: the 14 concrete products' own incoming/outgoing tables, `ApiController`'s and `ContentTypeValidator`'s outgoing tables.

## Step 3 — Records against SonarGraph

| Manifest row / item | Result | Evidence | Explanation |
|---|---|---|---|
| 1. `01` B1 convergent | holds | `01`; now also `04` (complete) | |
| 2. `01` D3 expected exception | holds | `01`; `04` `ServiceUtils.java Aggregated 3` | |
| 3. `01` unlisted `GetChecksumValidator` divergent | outcome-wrong | `01`; `04` | Edge exists, but it does not contradict the pattern: reads configuration via `ServiceUtils`, never calls the factory method (`GetChecksumValidator.java:22-23`) → `unlisted, no effect`. |
| 4. `01` unlisted `BbbWebApiGWApp` divergent | outcome-wrong | `01`; `04` | Edge exists, but calls only `isValidURL` (`BbbWebApiGWApp.scala:324`), not the factory method → `unlisted, no effect`. |
| 5. `01` B2, B3 convergent | holds | `01`; `03` | Row claims the edges only, not their kind. |
| 6. `01` D2 expected exception | holds | `01`; `03` | Only `GetChecksum` showed. The other D2 part, `Checksum`, does not show in the complete `03` table (local variable at `ValidationService.java:115` not counted); per the rules this is recorded, not a divergence. The row does not record it. |
| 7. `01` `ChecksumValidationGroup`, `ParamsUtil` "not a checklist item" | holds | `01`; `03` | Neither contradicts the pattern (validation group `ValidationService.java:146`, sanitizing `:189`), and the row gives the reason via section E. Wording should read `unlisted, no effect`. |
| 8. `02` B3, D2 convergent | outcome-wrong | `02` | B3 convergent holds ("New" filter shows the 14 products). D2 is an Ignore item: outcome should be `expected exception`, as section E already says. "Nothing else" is valid for the New kind only. |
| 9. B4 not checked | now-checkable | `05`, `06`, `07` (complete) | Products → abstract products present (8 + 6, `Aggregated`), abstract → `Request` `Implements`. The `Extends` kind of the 14 product edges is hidden → **partially checked**. |
| 9. B5 not checked | now-checkable | `05` Incoming `ContentTypeValidator.java Aggregated 4` | → **convergent**. |
| 9. C1 not checked | now-checkable | `05`, `06`, `07` Incoming (complete) | Incoming to `Request`: only `ContentTypeValidator`, `ValidationService` and the two abstract products; to the abstract products: only concrete products. No `ApiController`. Incoming to the 14 concrete products and `RequestParameters` not shown → **partially checked**. |
| 9. C2 not checked | holds | — | Needs the concrete products' incoming tables (or a New-filtered incoming graph); none taken. |
| 9. C3 not checked | now-checkable | `04` Incoming (complete): only `ApiController`, `BbbWebApiGWApp`, `GetChecksumValidator`, `ServiceUtils` | No edge from `Request` or any product to `ValidationService` → **convergent**. |
| 9. D1 not checked | holds | — | No table shows FQNs or the homonyms' users. |
| 10. D4 not checked (Spring XML) | holds | README: non-code files out of scope | |
| 11. D5 not checked (wildcard import) | holds | — | |
| (no row) files `03`–`07` | — | folder | Five table screenshots and their `.tsv` have no manifest row ("transcribed from screenshot"). |
| (no row) unlisted edges in `05`–`07` | — | `05`, `06`, `07` | `RequestWithChecksum → Checksum`; `Request` / `RequestWithChecksum` / `RequestWithSession` → `RequestParameters`: `unlisted, no effect`: type of the checksum field and type-parameter bound, neither contradicts the pattern (see 2b). |
| (no row) `MsgBuilder.scala → ValidationService` | — | `04` (complete, 4 rows) | The complete incoming table confirms the edge is absent although `bbb-common-web/src/main/scala/org/bigbluebutton/api2/MsgBuilder.scala:66` calls `ServiceUtils.getValidationService().isValidURL(url)` (inside a Scala lambda). Section E and log Next Steps item 10 leave this open; it is now shown by complete evidence, cause still unknown. |

**3b. Mismatches**
1. D2: manifest row 8 says `convergent`; section E says `expected exception`.
2. Unlisted edges: manifest rows 3–4, section E ("divergent (not in the checklist)") and session plan §5 ("0 (+2 unlisted)") label `GetChecksumValidator` and `BbbWebApiGWApp` as divergent; none of the unlisted edges contradicts the pattern, so they are `unlisted, no effect`. Manifest row 7 / section E say "not a checklist item" for the outgoing helpers instead of `unlisted, no effect`. §5 counts only 2 unlisted; the evidence has 8 (2 incoming, 2 outgoing helpers, 4 from `05`–`07`).
3. Section E "Evidence files" lists only `01`, `02`; the manifest has no rows for `03`–`07`; §5 does not reflect them (B4, B5, C1, C3 still counted as not checked).
4. File names `05`–`07` use the view `deps-in-out`, which is not in the README vocabulary (`deps-in`, `deps-out`). Session plan §2.5 names a screenshot `sg-50-factory-deps.png` that does not exist, and its checkboxes are unticked though the plan is marked completed.
5. Section E cites `MsgBuilder.scala:66` as "not shown in `01`… not investigated further"; the absence is now confirmed by complete table `04`.

## Summary

Diagram: 18 confirmed, 15 kind-not-shown, 1 out-of-scope, 0 missing, 0 should-draw, 10 omitted-ok. Records: 9 holds, 3 outcome-wrong, 4 now-checkable, 0 overclaim, 5 mismatches.

## Proposed changes (not applied)
1. **Manifest:** add rows for `03`–`07` (marked "transcribed from screenshot", header counts complete), with outcomes: B4 partially checked (`05`–`07`), B5 convergent (`05`), C1 partially checked (`05`–`07`), C3 convergent (`04`); keep C2, D1 not checked in their own row.
2. **Manifest:** rows 3–4 → `unlisted, no effect` (reasons as in section E); row 7 → `unlisted, no effect`; row 8 → split: B3 convergent, D2 expected exception. Add to the D2 row that `Checksum` does not show up (complete `03`).
3. **Manifest:** add `unlisted, no effect` rows for `RequestWithChecksum → Checksum` (field type) and the three `→ RequestParameters` type-bound edges, and for the confirmed absence of `MsgBuilder.scala → ValidationService` (`04`).
4. **Section E** (factory-method.md): add `03`–`07` to the evidence files; update B4, B5, C1, C3 as in 1; relabel the unlisted edges `unlisted, no effect` with their reasons; replace the `MsgBuilder` "not investigated" line with "absent in complete table `04`; cause unknown". Update the checklist Status line.
5. **Session plan §5 row:** convergent 5 (B1, B2, B3, B5, C3), partially checked 2 (B4, C1), divergent 0, unlisted 8 (all no effect), expected exception 2 (D2, D3), not checked 4 (C2, D1, D4, D5). Tick §2.5 and fix the screenshot name.
6. **README or file names:** either add `deps-in-out` (both panes) to the view vocabulary, or rename `05`–`07` (and their `.tsv`).
7. **Diagram:** no change needed. Optional, user: expand one product row in `06`/`07` (or use an `Extends` filter) to show the inheritance kind, and take the concrete products' incoming table/graph to check C2 and the rest of C1.
8. **Log:** Next Steps item 10 — update the `MsgBuilder` open question (absence confirmed by `04`).
