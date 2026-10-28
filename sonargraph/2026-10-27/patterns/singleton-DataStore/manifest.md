# Manifest — Singleton `DataStore` (2026-10-27)

Checklist: [findings/singleton.md](../../../../findings/singleton.md#sonargraph-checklist-for-the-users-manual-run) (items B, C, D). Results recorded in its section **E. Results**. Session: [session.md](../../session.md). Audit of this folder: [audit-sonargraph-singleton.md](../../../../findings/audit-sonargraph-singleton.md) (2026-10-28; its proposed changes applied 2026-10-28).

Transcribed tables ("transcribed from screenshot"; row counts match the pane headers, so both panes are complete):

| File | Pane | Header count | Rows |
|---|---|---|---|
| `03-deps-in-out-DataStore.tsv` | Incoming / Outgoing | 3 / 21 | 3 / 21 |

The Internal pane of `03` (36 elements, collapsed) is not transcribed; the self-dependency of `DataStore.java` falls in it.

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| `01-graph-DataStore.png`, `03-deps-in-out-DataStore.png` | `01`: graph centred on `DataStore.java` (selected, level 2), incoming at level 3, outgoing at level 1; self-loop on the file. `03`: incoming and outgoing tables of `DataStore.java` (transcribed from screenshot, 3/3 and 21/21 rows, complete; same Core-JVM files as `01`) | B1 | Present B1: `RecordingImportHandler`, `RecordingExportHandler` (and `RecordingServiceDbImpl`) → `DataStore` | 3 clients → `DataStore.java`: `RecordingExportHandler.java` (`Aggregated 4`), `RecordingImportHandler.java` (`Aggregated 4`), `RecordingServiceDbImpl.java` (`Aggregated 13`) | convergent |
| `01-graph-DataStore.png`, `03-deps-in-out-DataStore.png` | (same) | D1 | Ignore: D1 `RecordingServiceDbImpl` → `DataStore` | `RecordingServiceDbImpl.java` → `DataStore.java` (`Aggregated 13`) | expected exception |
| `01-graph-DataStore.png` | (same) | B2 | Present B2: `DataStore` → `DataStore` (self-dependency) | Self-loop on `DataStore.java` | convergent |
| `01-graph-DataStore.png`, `03-deps-in-out-DataStore.png` | (same) | C2 | Absent C2: `DataStore` → any client | The only Core-JVM outgoing files are the entities `CallbackData.java`, `Metadata.java`, `PlaybackFormat.java`, `Recording.java`, `Thumbnail.java` (`03`, complete); none is a client | convergent |
| `01-graph-DataStore.png`, `03-deps-in-out-DataStore.png` | (same) | — (not in the checklist) | — (not predicted) | `DataStore.java` → `Recording.java` (`Aggregated 21`), `Metadata.java` (`Aggregated 7`), `PlaybackFormat.java`, `Thumbnail.java`, `CallbackData.java` (`Aggregated 2` each) | unlisted, no effect: the Hibernate entity classes registered at `DataStore.java:33-37`, not clients |
| `03-deps-in-out-DataStore.png` | (same) | B3 | Present B3: `DataStore` → Hibernate `SessionFactory`, `Configuration` | `DataStore.java` → `SessionFactory` (`Aggregated 9`), `Configuration` (`Aggregated 9`), both External [Java]. Bare names; the FQNs follow from the only matching imports (`DataStore.java:5`, `:7`) | convergent |
| `02-graph-new-DataStore.png`, `03-deps-in-out-DataStore.png` | `02`: same element with the "New" (instantiation) filter: only `DataStore.java` and its self-loop remain. `03` (as above) | C1, B2 | Absent C1: any other type → `DataStore` constructor; Present B2: `DataStore` → `DataStore` (self-dependency) | Only `DataStore` creates `DataStore`; no other file instantiates it. `03` limits the incoming files to the 3 clients, none of which remains in `02` | convergent |
| — | no module-level screenshot; in this model bbb-recording-imex and bbb-common-web are source roots of the one module Core-JVM, and `03` does not show which root a file belongs to | B4 | Present B4: module bbb-recording-imex → module bbb-common-web | — | not checked |
| — | Spring XML is not parsed by SonarGraph | C3 | C3 (no Spring bean for `DataStore`) is in XML: not checkable in SonarGraph, skip. | — | not checked (verified in source only) |
| — | test sources are not in the Core-JVM module ([session.md](../../session.md)); consistent with `03` Incoming, which has no `RecordingStoreTest` row | D2 | Ignore: D2 `RecordingStoreTest` → `DataStore` (test) | — | not checked |
| — | no screenshot of the clients' own self-loops | D3 | Ignore: D3 self-dependencies of `RecordingImportHandler` and `RecordingExportHandler` | — | not checked |
