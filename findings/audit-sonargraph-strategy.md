# SonarGraph audit — Strategy `RecordingService`

- Date: 2026-10-28 (fresh session, not the one that wrote the manifest).
- Input folder: [sonargraph/2026-10-27/patterns/strategy-RecordingService/](../sonargraph/2026-10-27/patterns/strategy-RecordingService/manifest.md)
- Files read: `01-graph-RecordingService.png`, `02-deps-in-out-RecordingService.png`, `03-deps-in-out-RecordingServiceDbImpl.png`, `04-deps-in-out-RecordingServiceFileImpl.png`, `manifest.md`; [strategy.md](strategy.md) (checklist A–D, section E); [sonargraph-session-2026-10-27.md](sonargraph-session-2026-10-27.md) (§2.6, §5 row); [strategy-RecordingService.puml](../diagrams/design-patterns/strategy-RecordingService.puml); [sonargraph/README.md](../sonargraph/README.md); `sonargraph/2026-10-27/session.md`; [detect-strategy skill](../.claude/skills/detect-strategy/SKILL.md); source `bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java`, `RecordingServiceDbImpl.java`, `RecordingServiceFileImpl.java` and the files they reach.
- Transcription: 3 blind subagents, one per table, each given only the image path (dispatch prompts: `prompts/2026-10-28_13-58_sonargraph-audit-strategy/agents/2026-10-28_13-59-18_dispatch-transcribe-*.md`). The `.tsv` files keep a `pane` column, as the earlier audits did. For Incoming rows, the `to_scope` column holds the pane's "From scope" value (all `Core-JVM`). I re-checked all 74 rows against the images in this session.

Note: the manifest, section E, session plan §5 and `session.md` ("1 screenshot") cover only `01`. Files `02`, `03` and `04` are not referenced anywhere in the records.

## Step 1 — Transcription

| File | Pane | Header count | Rows | Complete |
|---|---|---|---|---|
| `02-deps-in-out-RecordingService.tsv` | Incoming | 3 | 3 | yes |
| `02-deps-in-out-RecordingService.tsv` | Outgoing | 11 | 11 | yes |
| `03-deps-in-out-RecordingServiceDbImpl.tsv` | Incoming | 0 | 0 | yes |
| `03-deps-in-out-RecordingServiceDbImpl.tsv` | Outgoing | 24 | 24 | yes |
| `04-deps-in-out-RecordingServiceFileImpl.tsv` | Incoming | 0 | 0 | yes |
| `04-deps-in-out-RecordingServiceFileImpl.tsv` | Outgoing | 37 | 37 | yes |

The Internal panes (`02`: 0 elements; `03`: 54, collapsed; `04`: 137, collapsed) were not transcribed.

Core-JVM rows:
- `02` Incoming: `MeetingService.java` (Aggregated 19), `RecordingServiceDbImpl.java` (Aggregated 2), `RecordingServiceFileImpl.java` (Aggregated 2).
- `02` Outgoing: `MakePresentationDownloadableMsg.java` (Parameter 1), `TextTracks.scala` (Parameter 1). The other 9 rows are `External [Java]`.
- `03` Outgoing: `DataStore.java` (Aggregated 13), `RecordingService.java` (Aggregated 2), `Metadata.java` (Aggregated 10), `Recording.java` (Aggregated 8), `MakePresentationDownloadableMsg.java` (Parameter 1), `TextTracks.scala` (Parameter 1), `XmlService.java` (Aggregated 8), `RecordingMetadataReaderHelper.java` (Aggregated 2). 16 external rows.
- `04` Outgoing: `TextTracks.scala` (Parameter 1), `RecordingMetadata.java` (Aggregated 16), `RecordingMetadataReaderHelper.java` (Aggregated 23), `Recording.java` (Aggregated 39), `MakePresentationDownloadableMsg.java` (Aggregated 6), `Util.java` (Aggregated 5), `RecordingService.java` (Aggregated 2), `Recording.scala` (Virtual Method Call 1), `XmlService.java` (Aggregated 4). 28 external rows.

Homonyms (FQN from the imports): `Recording.java` in `03` is `org.bigbluebutton.api.model.entity.Recording` (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:6`); in `04` it is `org.bigbluebutton.api.domain.Recording` (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:42`). `Util.java` in `04` is `org.bigbluebutton.api.Util` (`RecordingServiceFileImpl.java:40`), not `org.bigbluebutton.presentation.Util`.

Graph (read from the image):
- `01-graph-RecordingService.png`: `RecordingService.java` (selected, level 2). Incoming edges from `MeetingService.java`, `RecordingServiceDbImpl.java`, `RecordingServiceFileImpl.java` (level 3). Outgoing edges to `MakePresentationDownloadableMsg.java` and `TextTracks.scala` (level 1). These are exactly the Core-JVM files of complete table `02`, so `01` is not filtered or cropped for Core-JVM edges. No edge kind is shown.

## Step 2 — Diagram against SonarGraph

| Arrow or edge | Result | Evidence | Explanation |
|---|---|---|---|
| `ResourcesXml ..> RecordingServiceFileImpl : <<create>>` | out-of-scope | `04` Incoming `[0 elements]` | `ResourcesXml` is Spring XML (`bigbluebutton-web/grails-app/conf/spring/resources.xml:163`), which SonarGraph does not model. The empty incoming pane of `04` is consistent with that. |
| `ResourcesXml ..> MeetingService : setRecordingService()` | out-of-scope | — | Same: XML end (`resources.xml:52`, `:56`). |
| `MeetingService --> RecordingService` (association) | kind-not-shown | `02` Incoming `MeetingService.java Aggregated 19`; `01` | The edge exists. `Aggregated` hides whether it includes a field type. Code: field `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:91`, calls `:833`, `:863`, `:873`. |
| `RecordingServiceFileImpl ..\|> RecordingService` | kind-not-shown | `02` Incoming `Aggregated 2`; `04` Outgoing `Aggregated 2`; `01` | The edge exists; `Implements` is hidden by `Aggregated`. Code: `RecordingServiceFileImpl.java:53` `implements RecordingService`. |
| `RecordingServiceDbImpl ..\|> RecordingService` | kind-not-shown | `02` Incoming `Aggregated 2`; `03` Outgoing `Aggregated 2`; `01` | As above. Code: `RecordingServiceDbImpl.java:21`. |
| 2b: `RecordingService → MakePresentationDownloadableMsg.java` | omitted-ok | `02` Outgoing `Parameter 1`; `01` | Parameter type of `processMakePresentationDownloadableMsg` (`bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:47`), one of the 12 operations the diagram does not draw. A message data class, not a Strategy role (`.claude/skills/detect-strategy/SKILL.md:17`: data classes are not participants). |
| 2b: `RecordingService → TextTracks.scala` | omitted-ok | `02` Outgoing `Parameter 1`; `01` | `UploadedTrack` (declared in `bbb-common-web/src/main/scala/org/bigbluebutton/api2/domain/TextTracks.scala:7`) is the parameter of `putRecordingTextTrack` (`RecordingService.java:36`). Data class, not a participant. |
| 2b: `RecordingServiceDbImpl → DataStore.java` | omitted-ok | `03` Outgoing `Aggregated 13` | Storage back end: field `RecordingServiceDbImpl.java:38`, `DataStore.getInstance()` at `:42`. `DataStore` never calls the Strategy and is not the Context; it is the presented Singleton, recorded as checklist item D2. |
| 2b: `RecordingServiceDbImpl → Metadata.java` | omitted-ok | `03` Outgoing `Aggregated 10` | Hibernate entity used in the metadata filter (`RecordingServiceDbImpl.java:127`, `:131`, `:200`). Data class. |
| 2b: `RecordingServiceDbImpl → Recording.java` (`api.model.entity`) | omitted-ok | `03` Outgoing `Aggregated 8` | Hibernate entity (`RecordingServiceDbImpl.java:6`, `:138`). Data class. |
| 2b: `RecordingServiceDbImpl → MakePresentationDownloadableMsg.java` | omitted-ok | `03` Outgoing `Parameter 1` | Parameter of the implemented operation (`RecordingServiceDbImpl.java:229`). Data class. |
| 2b: `RecordingServiceDbImpl → TextTracks.scala` | omitted-ok | `03` Outgoing `Parameter 1` | `UploadedTrack` parameter (`RecordingServiceDbImpl.java:56`). Data class. |
| 2b: `RecordingServiceDbImpl → XmlService.java` | omitted-ok | `03` Outgoing `Aggregated 8` | Response-building helper: field `RecordingServiceDbImpl.java:39`, calls `:78`, `:148-149`, setter-injected `:274`. Not a Strategy role; it does not reach the Context or the Strategy interface. |
| 2b: `RecordingServiceDbImpl → RecordingMetadataReaderHelper.java` | omitted-ok | `03` Outgoing `Aggregated 2` | Setter-injected helper (`RecordingServiceDbImpl.java:30`, `:270`). Not a participant. |
| 2b: `RecordingServiceFileImpl → TextTracks.scala` | omitted-ok | `04` Outgoing `Parameter 1` | `UploadedTrack` parameter (`RecordingServiceFileImpl.java:202`). Data class. |
| 2b: `RecordingServiceFileImpl → RecordingMetadata.java` | omitted-ok | `04` Outgoing `Aggregated 16` | Domain data class for one recording's metadata (`RecordingServiceFileImpl.java:43`, `:183`, `:227`). Not a participant. |
| 2b: `RecordingServiceFileImpl → RecordingMetadataReaderHelper.java` | omitted-ok | `04` Outgoing `Aggregated 23` | Setter-injected helper: field `RecordingServiceFileImpl.java:62`, setter `:447`, calls `:529`, `:554`. Not a participant. |
| 2b: `RecordingServiceFileImpl → Recording.java` (`api.domain`) | omitted-ok | `04` Outgoing `Aggregated 39` | State constants of the domain class (`RecordingServiceFileImpl.java:42`, `:460-466`). Data class. |
| 2b: `RecordingServiceFileImpl → MakePresentationDownloadableMsg.java` | omitted-ok | `04` Outgoing `Aggregated 6` | Parameter and field reads of the message (`RecordingServiceFileImpl.java:79-82`). Data class. |
| 2b: `RecordingServiceFileImpl → Util.java` (`org.bigbluebutton.api`) | omitted-ok | `04` Outgoing `Aggregated 5` | Static presentation-file helpers (`RecordingServiceFileImpl.java:81-82`, `:92`, `:99-100`). Not a participant. |
| 2b: `RecordingServiceFileImpl → Recording.scala` | omitted-ok | `04` Outgoing `Virtual Method Call 1` | Call `rm.getRecMeta().id()` on `RecMeta` (`RecordingServiceFileImpl.java:219`), declared in `bbb-common-web/src/main/scala/org/bigbluebutton/api2/domain/Recording.scala:191`. Data class. |
| 2b: `RecordingServiceFileImpl → XmlService.java` | omitted-ok | `04` Outgoing `Aggregated 4` | Field `RecordingServiceFileImpl.java:63`, setter `:451`. Helper, not a participant. |

External rows are ignored: the diagram draws no external element (`Pageable` etc. appear only inside `...`).

No screenshot covers `MeetingService.java`'s own table. Its edge to the Strategy is confirmed from the target side (`02`), and its absence of edges to the concrete strategies from the targets' complete incoming panes (`03`, `04`).

## Step 3 — Records against SonarGraph

| Manifest row / item | Result | Evidence | Explanation |
|---|---|---|---|
| 1. `01` B1 convergent | holds | `01`; now also `02` Incoming (complete, `MeetingService.java Aggregated 19`) | The plan's B1 claims no edge kind. |
| 2. `01` B2, B3 convergent | outcome-wrong | `01` (no kinds); `02` Incoming, `03`/`04` Outgoing: `Aggregated 2` each | B2 and B3 predict "(implements)". Every piece of evidence shows the edge but hides the kind, and the row itself says "edge kind not shown; implements confirmed in code". Only the edge part is covered by SonarGraph, so each item is **partially checked**, as the Factory Method audit ruled for B4 ([audit-sonargraph-factory-method.md](audit-sonargraph-factory-method.md)). The code citation is correct and is labelled as code, so this is not an overclaim. |
| 3. `01` C3 convergent | holds | `01`; now also `02` Incoming (complete, 3 rows) | Only `MeetingService` and the two implementations reach `RecordingService.java`. |
| 4. `01` C4 partially checked | now-checkable | `02`, `03`, `04` Outgoing (complete: 11, 24, 37 rows) | None of the three files has an outgoing row to `MeetingService.java`. Both sides are now covered → **convergent**. |
| 5. `01` D1 expected exception | holds | `01`; also `04` Incoming `[0 elements]` | No edge shows the Spring wiring. The wired `RecordingServiceFileImpl` has no incoming dependency at all, which is D1's prediction seen from the target side. |
| 6. C1 not checked | now-checkable | `03` Incoming `[0 elements]`; `04` Incoming `[0 elements]` (complete) | `MeetingService.java` does not reach either concrete strategy → **convergent**. A complete incoming pane of the target is enough; `MeetingService`'s own outgoing table is not needed. |
| 7. C2 not checked | now-checkable | `03`, `04` Incoming `[0 elements]` (complete) | No code type reaches either implementation → **convergent**. |
| 8. D2 not checked | now-checkable | `03` Outgoing `DataStore.java Aggregated 13` | Shows up as predicted → **expected exception**. `DataStore.java` is `org.bigbluebutton.api.util.DataStore` (`RecordingServiceDbImpl.java:8`). |
| 9. D3 not checked | now-checkable | `03` Incoming `[0 elements]` (complete) | Shows up as predicted → **expected exception**. |
| 10. D4 not checked | holds | folder | No package-cycle screenshot; the tables are file-level and cannot show it. |
| (no row) `RecordingService → MakePresentationDownloadableMsg`, `TextTracks` | unlisted, no effect | `01`, `02` | Manifest row 4 lists them only as observed. Parameter data types of strategy operations (`RecordingService.java:36`, `:47`), not a client reaching a concrete strategy. |
| (no row) implementations → `DataStore` (D2 aside), `Metadata`, `Recording` ×2, `RecordingMetadata`, `RecordingMetadataReaderHelper`, `XmlService`, `Util`, `MakePresentationDownloadableMsg`, `TextTracks`, `Recording.scala` | unlisted, no effect | `03`, `04` Outgoing | Each is a data class or a helper the concrete strategy uses internally (see Step 2b). None is the Context and none points back at the family. |
| (no row) `RecordingServiceFileImpl` has no incoming dependency | unlisted, no effect | `04` Incoming `[0 elements]` | D3 records "no incoming dependency" only for `RecordingServiceDbImpl` and explains it by "not wired by default". The wired implementation shows the same, because the wiring is XML (D1). The empty pane follows from C2 and D1; it does not contradict the pattern. D3's reason is incomplete, not wrong. |
| (no row) files `02`, `03`, `04` | — | folder | Three complete table screenshots (and now their `.tsv`) have no manifest row ("transcribed from screenshot"). |

**3b. Mismatches**
1. Files `02`, `03`, `04` are missing from the manifest, from section E's "Evidence files" and run description ("graph of `RecordingService.java`"), from `session.md` (Contents: "1 screenshot") and from session plan §5. As a result C1, C2, D2, D3 are still recorded as not checked and C4 as partially checked.
2. B2, B3: the manifest (row 2), section E (row "B2, B3") and §5 (counted in "Convergent 4") record them as convergent; under the outcome rules they are partially checked.
3. §5 row and section E are consistent with the manifest as it stands (4 / 1 / 0 / 1 / 5 = 11 items), but all three are stale. With `02`–`04` and the B2/B3 correction, the counts become convergent 5 (B1, C1, C2, C3, C4), partially checked 2 (B2, B3), divergent 0, expected exception 3 (D1, D2, D3), not checked 1 (D4), for a total of 11.
4. The log's Patterns Summary line for Strategy ("Context + 2 implementations (B1–B3), C3 convergent; … C1, C2 not checked") is stale for the same reasons and does not mention C4 or D2–D4.
5. Unlisted edges are not recorded with an `unlisted, no effect` outcome; manifest row 4 and section E C4 only name `MakePresentationDownloadableMsg.java` and `TextTracks.scala` as observed.
6. Session plan §2.6: the checkboxes are still `[ ]` although the plan is titled "(completed)", and it names the screenshot `sg-60-strategy-deps.png` (a deps table of `RecordingService`). `session.md` already explains that the `sg-NN` names were replaced; cosmetic only. The planned deps table does exist now as `02`.
7. File naming: `02`–`04` use the view `deps-in-out`, which is not in the README vocabulary, and the README `.tsv` format has no `pane` column. Same open decision as in the Adapter, Factory Method and Singleton audits.

## Summary

Diagram: 0 confirmed, 3 kind-not-shown, 2 out-of-scope, 0 should-draw, 0 covered, 17 omitted-ok, 0 missing, 0 kind-mismatch, 0 not-verifiable. Records: 4 holds, 1 outcome-wrong, 5 now-checkable, 0 overclaim, 0 evidence-invalid, 3 unlisted (no effect) not recorded, 7 mismatches.

None of these results contradicts the finding. The new evidence strengthens it: complete tables show that no code type reaches either concrete strategy (C1, C2) and that nothing in the family points back at the Context (C4). The Strategy verdict and its `confirmed` confidence are unaffected.

## Proposed changes (not applied)
1. **Manifest:** add rows for `02`, `03`, `04` ("transcribed from screenshot"; Incoming/Outgoing 3/11, 0/24, 0/37, all complete). Record C1, C2 and C4 as convergent, D2 and D3 as expected exception, citing those files. Cite `02` as complete evidence for B1 and C3.
2. **Manifest, section E, §5:** change B2 and B3 from convergent to partially checked (edge present in `01`–`04`; `Implements` hidden by `Aggregated`; kind confirmed in code only).
3. **Manifest and section E:** add the unlisted edges with outcome `unlisted, no effect` (interface → `MakePresentationDownloadableMsg`, `TextTracks`; the implementations' data-class and helper edges; `RecordingServiceFileImpl` has no incoming dependency, explained by D1).
4. **Section E:** update the run description and "Evidence files" to list `01`–`04`; keep the verdict line.
5. **Session plan §5:** Strategy row → 5 / 2 / 0 / 3 / 1, and update its note (C1, C2, C4 convergent from complete tables; B2, B3 kind not shown).
6. **`session.md`:** Contents row for `patterns/strategy-RecordingService/` → "4 screenshots, 3 transcribed tables".
7. **Log Patterns Summary:** update the Strategy SonarGraph clause to the new outcomes.
8. **Checklist D3 (optional):** note that `RecordingServiceFileImpl` also has no incoming dependency in SonarGraph, because Spring XML is not modelled (D1), so "not wired by default" is not the only reason.
9. **Diagram:** no change. Every drawn code edge exists in SonarGraph; the two XML arrows are out of SonarGraph's scope, and no undrawn edge reaches a pattern participant.
10. **README (open decision, shared with earlier audits):** add `deps-in-out` to the view vocabulary and the `pane` column to the `.tsv` format, or rename the files.
