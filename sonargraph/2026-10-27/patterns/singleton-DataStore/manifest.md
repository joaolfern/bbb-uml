# Manifest — Singleton `DataStore` (2026-10-27)

Checklist: [findings/singleton.md](../../../../findings/singleton.md#sonargraph-checklist-for-the-users-manual-run) (items B, C, D). Results recorded in its section **E. Results**. Session: [session.md](../../session.md).

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| `01-graph-DataStore.png` | Graph centred on `DataStore.java` (selected, level 2), incoming at level 3, outgoing at level 1; self-loop on the file | B1, D1 | Present B1: `RecordingImportHandler`, `RecordingExportHandler` (and `RecordingServiceDbImpl`) → `DataStore`; Ignore: D1 `RecordingServiceDbImpl` → `DataStore` | 3 clients → `DataStore.java`: `RecordingExportHandler.java`, `RecordingImportHandler.java`, `RecordingServiceDbImpl.java` | convergent (`RecordingServiceDbImpl` is the expected D1 client) |
| `01-graph-DataStore.png` | (same) | B2 | Present B2: `DataStore` → `DataStore` (self-dependency) | Self-loop on `DataStore.java` | convergent |
| `01-graph-DataStore.png` | (same) | C2 | Absent C2: `DataStore` → any client | Outgoing edges only to the entities `CallbackData.java`, `Metadata.java`, `PlaybackFormat.java`, `Recording.java`, `Thumbnail.java`; none to a client | convergent |
| `02-graph-new-DataStore.png` | Same element with the "New" (instantiation) filter: only `DataStore.java` and its self-loop remain | C1, B2 | Absent C1: any other type → `DataStore` constructor; Present B2: `DataStore` → `DataStore` (self-dependency) | Only `DataStore` creates `DataStore`; no other file instantiates it | convergent |
| — | external (Hibernate) dependencies are not shown in `01` | B3 | Present B3: `DataStore` → Hibernate `SessionFactory`, `Configuration` | — | not checked |
| — | no module-level screenshot | B4 | Present B4: module bbb-recording-imex → module bbb-common-web | — | not checked |
| — | Spring XML is not parsed by SonarGraph | C3 | C3 (no Spring bean for `DataStore`) is in XML: not checkable in SonarGraph, skip. | — | not checked (verified in source only) |
| — | test sources are not in the Core-JVM module ([session.md](../../session.md)) | D2 | Ignore: D2 `RecordingStoreTest` → `DataStore` (test) | — | not checked |
| — | no screenshot of the clients' own self-loops | D3 | Ignore: D3 self-dependencies of `RecordingImportHandler` and `RecordingExportHandler` | — | not checked |
