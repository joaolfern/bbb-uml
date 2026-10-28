# Manifest — Strategy `RecordingService` (2026-10-27)

**Strategy confirmed: the Context and both implementations depend only on the interface; which implementation is used is chosen in Spring XML and is not visible in SonarGraph.**

Checklist: [findings/strategy.md](../../../../findings/strategy.md#sonargraph-checklist-for-the-users-manual-run) (items B, C, D). Results recorded in its section **E. Results**. Session: [session.md](../../session.md).

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| `01-graph-RecordingService.png` | Graph centred on `RecordingService.java` (selected, level 2), incoming at level 3, outgoing at level 1 | B1 | Present B1: `MeetingService` → `RecordingService` | `MeetingService.java` → `RecordingService.java` (Context) | convergent |
| `01-graph-RecordingService.png` | (same) | B2, B3 | Present B2: `RecordingServiceFileImpl` → `RecordingService` (implements); Present B3: `RecordingServiceDbImpl` → `RecordingService` (implements) | `RecordingServiceFileImpl.java` → `RecordingService.java`, `RecordingServiceDbImpl.java` → `RecordingService.java` (edge kind not shown; implements confirmed in code: `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`) | convergent |
| `01-graph-RecordingService.png` | (same) | C3 | Absent C3: any type other than `MeetingService` and the two implementations → `RecordingService` | Only those 3 files reach `RecordingService.java` | convergent |
| `01-graph-RecordingService.png` | (same) | C4 | Absent C4: `RecordingService` / implementations → `MeetingService` | Interface side: outgoing edges only to `MakePresentationDownloadableMsg.java` and `TextTracks.scala`; none to `MeetingService`. Implementation side: no screenshot of the implementations' outgoing edges | partially checked (interface side only) |
| `01-graph-RecordingService.png` | (same) | D1 | Ignore: D1 no edge from configuration | No edge shows which implementation is wired; the choice is in Spring XML | expected exception (runtime wiring not visible) |
| — | no screenshot of `MeetingService`'s outgoing edges | C1 | Absent C1: `MeetingService` → `RecordingServiceFileImpl` / `RecordingServiceDbImpl` | — | not checked |
| — | no screenshot of the implementations' incoming edges | C2 | Absent C2: any code type → `RecordingServiceFileImpl` / `RecordingServiceDbImpl` | — | not checked |
| — | no screenshot of `RecordingServiceDbImpl`'s outgoing edges | D2 | Ignore: D2 `RecordingServiceDbImpl` → `DataStore` | — | not checked |
| — | no screenshot of `RecordingServiceDbImpl`'s incoming edges | D3 | Ignore: D3 `RecordingServiceDbImpl` has no incoming dependency | — | not checked |
| — | no package-cycle screenshot | D4 | Ignore: D4 package cycle `api` ↔ `api.service.impl` (redirect validators) | — | not checked |
