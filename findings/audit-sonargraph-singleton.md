# SonarGraph audit — Singleton `DataStore`

- Date: 2026-10-28 (fresh session, not the one that wrote the manifest).
- Input folder: [sonargraph/2026-10-27/patterns/singleton-DataStore/](../sonargraph/2026-10-27/patterns/singleton-DataStore/manifest.md)
- Files read: `01-graph-DataStore.png`, `02-graph-new-DataStore.png`, `03-deps-in-out-DataStore.png`, `manifest.md`; [singleton.md](singleton.md) (checklist A–D, section E); [sonargraph-session-2026-10-27.md](sonargraph-session-2026-10-27.md) (§2.4, §5 row); [singleton-DataStore.puml](../diagrams/design-patterns/singleton-DataStore.puml); [sonargraph/README.md](../sonargraph/README.md); `sonargraph/2026-10-27/session.md`; [detect-singleton skill](../.claude/skills/detect-singleton/SKILL.md); source `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java` and the three clients.
- Transcription: 1 blind subagent, given only the image path (dispatch prompt: `prompts/2026-10-28_09-17_sonargraph-audit-singleton/agents/01_2026-10-28_09-17-19_dispatch-transcribe-03-deps-in-out-DataStore-abfff0238cecf395d.md`). The `.tsv` keeps a `pane` column, as the Adapter and Factory Method audits did. For Incoming rows, the `to_scope` column holds the pane's "From scope" value (all `Core-JVM`). I re-checked all 24 rows against the image in this session.

Note: the manifest, section E, session plan §5 and `session.md` ("2 screenshots") cover only `01` and `02`. File `03` is not referenced anywhere in the records.

## Step 1 — Transcription

| File | Pane | Header count | Rows | Complete |
|---|---|---|---|---|
| `03-deps-in-out-DataStore.tsv` | Incoming | 3 | 3 | yes |
| `03-deps-in-out-DataStore.tsv` | Outgoing | 21 | 21 | yes |

The Internal pane (`Internal - From [36 elements]`) is collapsed and was not transcribed. The self-dependency of `DataStore.java` falls in that pane, not in Incoming or Outgoing.

Core-JVM rows:
- `03` Incoming: `RecordingExportHandler.java` (Aggregated 4), `RecordingImportHandler.java` (Aggregated 4), `RecordingServiceDbImpl.java` (Aggregated 13).
- `03` Outgoing: `PlaybackFormat.java` (Aggregated 2), `Metadata.java` (Aggregated 7), `Thumbnail.java` (Aggregated 2), `CallbackData.java` (Aggregated 2), `Recording.java` (Aggregated 21).
- `03` Outgoing, external (`External [Java]`, 16 rows): among them `SessionFactory` (Aggregated 9) and `Configuration` (Aggregated 9), which checklist item B3 names, and `LoggerFactory`, the only row with an explicit kind (`Static Method Call` 1). The others are `Exception`, `List`, `Iterator`, `Root`, `Query`, `NoResultException`, `Transaction`, `Class`, `CriteriaQuery`, `CriteriaBuilder`, `Logger`, `Session` and `Long`.

Graphs (read from the image):
- `01-graph-DataStore.png`: `DataStore.java` (selected, level 2) has a self-loop. Incoming edges come from `RecordingExportHandler.java`, `RecordingImportHandler.java` and `RecordingServiceDbImpl.java` (level 3). Outgoing edges go to `CallbackData.java`, `Metadata.java`, `PlaybackFormat.java`, `Recording.java` and `Thumbnail.java` (level 1). These are the same Core-JVM files as in complete table `03`, so `01` is not filtered or cropped for Core-JVM edges. External elements are not drawn.
- `02-graph-new-DataStore.png` ("New" filter): only `DataStore.java` remains, with a self-loop.

## Step 2 — Diagram against SonarGraph

| Arrow or edge | Result | Evidence | Explanation |
|---|---|---|---|
| `DataStore --> DataStore` (self-association) | kind-not-shown | `01` self-loop; `02` self-loop under the New filter | The self-edge exists. The graphs cannot show the drawn kind (a field of its own type). `02` shows that the self-edge includes a `New` dependency. Code: field `private static DataStore instance` at `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:24`; `new DataStore()` at `:43`. |
| `RecordingImportHandler --> DataStore : getInstance()` (association) | kind-not-shown | `03` Incoming `RecordingImportHandler.java Aggregated 4`; `01` | The edge exists. `Aggregated` hides whether it is a field type. Code: field `private DataStore dataStore` at `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:31`; `getInstance()` at `:35`. |
| `RecordingExportHandler --> DataStore : getInstance()` (association) | kind-not-shown | `03` Incoming `RecordingExportHandler.java Aggregated 4`; `01` | As above. Code: `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:35` (field), `:39` (`getInstance()`). |
| `RecordingServiceDbImpl --> DataStore : getInstance()` (association) | kind-not-shown | `03` Incoming `RecordingServiceDbImpl.java Aggregated 13`; `01` | As above. Code: `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:38` (field), `:42` (`getInstance()`). |
| 2b: `DataStore → DataStore` «create» (New) | covered | `02` self-loop under the New filter | Covered by the self-association `DataStore --> DataStore` (one arrow per pair). Its evidence comment cites the instantiation at `DataStore.java:43` together with the field at `:24`. No new arrow is proposed. |
| 2b: `DataStore → Recording.java` | omitted-ok | `03` Outgoing `Aggregated 21`; `01` | Entity class registered with Hibernate (`DataStore.java:33`) and used as the query and return type of the finder methods (`:118`, `:146`, `:174`, `:254`). It is the persisted data, not a Singleton role: the skill defines only the Singleton and its clients that use the access point (`.claude/skills/detect-singleton/SKILL.md:6`, `:27`). `Recording` never calls `getInstance()` (the grep for `DataStore` in main sources finds only the three clients). |
| 2b: `DataStore → Metadata.java` | omitted-ok | `03` Outgoing `Aggregated 7`; `01` | Entity registered at `DataStore.java:34`; query and return type of `findMetadataByFilter` (`:202`, `:211-212`). Not a participant (same reason). |
| 2b: `DataStore → PlaybackFormat.java` | omitted-ok | `03` Outgoing `Aggregated 2`; `01` | Entity registered at `DataStore.java:35`. Not a participant. |
| 2b: `DataStore → Thumbnail.java` | omitted-ok | `03` Outgoing `Aggregated 2`; `01` | Entity registered at `DataStore.java:36`. Not a participant. |
| 2b: `DataStore → CallbackData.java` | omitted-ok | `03` Outgoing `Aggregated 2`; `01` | Entity registered at `DataStore.java:37`. Not a participant. |

External rows (`SessionFactory`, `Configuration` and the other 14) are ignored for Step 2. The diagram does not draw them as elements; `SessionFactory` appears only as an attribute type (`- sessionFactory : SessionFactory`). The table agrees with that attribute: `DataStore.java → SessionFactory Aggregated 9`.

No screenshot covers the clients' own tables (incoming to the clients, their other outgoing edges or their self-loops).

## Step 3 — Records against SonarGraph

| Manifest row / item | Result | Evidence | Explanation |
|---|---|---|---|
| 1. `01` B1 convergent | holds | `01`; now also `03` Incoming (complete, 3 rows) | The 3 clients → `DataStore.java`. The plan's prediction claims no edge kind, so the graph is enough. |
| 1. `01` D1 "convergent" | outcome-wrong | `01`; `03` Incoming `RecordingServiceDbImpl.java Aggregated 13` | D1 is an Ignore item that shows up as predicted, so its outcome is **expected exception**, not convergent. §5 already counts it as 1 expected exception; the manifest and section E label it convergent. |
| 2. `01` B2 convergent | holds | `01` self-loop | Present item, edge found. |
| 3. `01` C2 convergent | holds | `01` (all Core-JVM outgoing edges, matching `03`); `03` Outgoing (complete, 21 rows) | The only Core-JVM outgoing files are the 5 entities; none is a client. `03` is the complete evidence that shows the absence. |
| 4. `02` C1 convergent | holds | `02` (New filter); `03` Incoming (complete) | With the New filter, the only remaining edge is the self-loop. The filter selects exactly the kind the item is about, so it shows the absence of other `New` edges. `03` independently limits the incoming files to the 3 clients, all `Aggregated`, and none of them remains in `02`. |
| 4. `02` B2 convergent | holds | `02` | The self-loop also shows the `New` kind (`DataStore.java:43`). |
| 5. B3 not checked | now-checkable | `03` Outgoing `SessionFactory Aggregated 9`, `Configuration Aggregated 9` (External [Java]) | The item names these external elements, so the rows count → **convergent**. The table shows bare names. The FQNs follow from the only matching imports, `org.hibernate.SessionFactory` and `org.hibernate.cfg.Configuration` (`DataStore.java:5`, `:7`), and `javax.persistence.*` (`:16`) has no `Configuration`. The kind is not part of the item. |
| 6. B4 not checked | holds | `session.md`: one module, Core-JVM; `03` scope column `Core-JVM` only | In this model, bbb-recording-imex and bbb-common-web are source roots of the one module Core-JVM, not modules, and `03` does not show which root a file belongs to. The file edges `RecordingImportHandler`/`RecordingExportHandler` → `DataStore` imply the root dependency only through the source paths. That would be a code result, not a SonarGraph result, so the item stays not checked. |
| 7. C3 not checked (verified in source only) | holds | `README.md`: non-code files out of scope | The row is labelled correctly and does not present the grep as a SonarGraph result. |
| 8. D2 not checked | holds | `session.md` (test sources not loaded) | It is consistent with complete `03` Incoming, which has no `RecordingStoreTest` row. |
| 9. D3 not checked | holds | `01` | `01` shows no loop on the client nodes. A graph centred on `DataStore.java` is not shown to draw edges that do not touch it, so this cannot show absence; the clients' own tables or graphs were not taken. |
| (no row) `DataStore → Recording`, `Metadata`, `PlaybackFormat`, `Thumbnail`, `CallbackData` | unlisted, no effect | `01`, `03` | Manifest row 3 lists them only as "observed". They are the Hibernate entity classes (`DataStore.java:33-37`), not clients, so they do not contradict the pattern. |
| (no row) file `03` | — | folder | A complete table screenshot (and now its `.tsv`) has no manifest row ("transcribed from screenshot"). |

**3b. Mismatches**
1. File `03` is missing from the manifest, from section E's "Evidence files" and run description (only `01`, `02`), from `session.md` (Contents: "2 screenshots") and from session plan §5. As a result, B3 is still recorded as not checked, and the log's Next Steps item 9 still asks the user for the external dependencies of `DataStore.java`, which `03` provides.
2. D1: the manifest (row 1, "convergent (`RecordingServiceDbImpl` is the expected D1 client)") and section E (row "B1, D1 … convergent") label it convergent. §5 counts it as expected exception (4 / 0 / 0 / 1 / 5). §5 is right under the outcome rules; the other two are not.
3. §5 row and the log's Patterns Summary ("B3, B4 not checked") are stale. With `03`, the counts become convergent 5 (B1, B2, B3, C1, C2), partially checked 0, divergent 0, expected exception 1 (D1), not checked 4 (B4, C3, D2, D3), for a total of 10.
4. Unlisted edges (the 5 entity files) are not recorded with an `unlisted, no effect` outcome. Manifest row 3 and section E C2 mention them only as observed.
5. Session plan §2.4: the checkboxes are still `[ ]` although the plan is titled "(completed)". It names the screenshot `sg-40-singleton-deps.png`; `session.md` already explains that the `sg-NN` names were replaced, so this is a cosmetic difference only.
6. File naming: `03` uses the view `deps-in-out`, which is not in the README vocabulary, and the README `.tsv` format has no `pane` column. The same decision is open from the Adapter and Factory Method audits.

## Summary

Diagram: 0 confirmed, 4 kind-not-shown, 0 should-draw, 1 covered, 5 omitted-ok, 0 missing, 0 kind-mismatch, 0 not-verifiable, 0 out-of-scope. Records: 9 holds, 1 outcome-wrong, 1 now-checkable, 0 overclaim, 0 evidence-invalid, 5 unlisted (no effect) not recorded, 6 mismatches.

None of these results contradicts the finding. The Singleton verdict and its `confirmed` confidence are unaffected.

## Proposed changes (not applied)
1. **Manifest:** add a row for `03` ("transcribed from screenshot", Incoming 3/3 and Outgoing 21/21, complete). Under it, record B3 as convergent (`SessionFactory`, `Configuration`, External [Java], 9 each) and cite `03` as the complete evidence for B1, C1 and C2.
2. **Manifest row 1:** split D1 into its own row with the outcome **expected exception**.
3. **Manifest:** remove the B3 "not checked" row. Add an `unlisted, no effect` row for the 5 entity files (Hibernate entities, `DataStore.java:33-37`, not clients).
4. **Section E (`singleton.md`):** add `03` to "Evidence files" and to the run description. Split "B1, D1" into B1 convergent and D1 expected exception. Change B3 to convergent (`03`). Add the unlisted row. Update the checklist "Status" line. Optional: in B4's wording, note that the Maven modules are source roots of Core-JVM in this model.
5. **Session plan §5:** change the Singleton row to 5 / 0 / 0 / 1 / 4. Notes: B3 checked via `03`. Optionally tick the §2.4 checkboxes.
6. **`sonargraph/2026-10-27/session.md`:** change the singleton Contents to "3 screenshots, 1 transcribed table".
7. **Log:** in the Singleton line of the Patterns Summary, change B3 to convergent. In Next Steps item 9, mark the optional B3 request (external dependencies of `DataStore.java`) as done.
8. **File naming:** settle `deps-in-out` and the `.tsv` `pane` column in the README, together with the open item from the Adapter and Factory Method audits.
9. **B4 (optional, user):** a SonarGraph view of the source root `bbb-recording-imex/src/main/java` and its outgoing dependencies would check B4 at the root level.
10. **Diagram:** no change required (0 missing, 0 kind-mismatch, 0 should-draw). The "New" self-edge is covered by the existing self-association.
