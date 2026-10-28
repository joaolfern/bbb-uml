# Manifest — Factory Method `ValidationService` (2026-10-27)

Checklist: [findings/factory-method.md](../../../../findings/factory-method.md#sonargraph-checklist-for-the-users-manual-run) (items B, C, D). Results recorded in its section **E. Results**. Session: [session.md](../../session.md).

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| `01-graph-ValidationService.png` | Graph centred on `ValidationService.java` (selected, level 2), incoming at level 3, outgoing at level 1; self-loop on the file | B1 | Present B1: `ApiController` → `ValidationService` | `ApiController.groovy` → `ValidationService.java` | convergent |
| `01-graph-ValidationService.png` | (same) | D3 | Ignore: D3 `ServiceUtils` → `ValidationService` | `ServiceUtils.java` → `ValidationService.java` | expected exception |
| `01-graph-ValidationService.png` | (same) | — (not in the checklist) | — (not predicted) | `GetChecksumValidator.java` → `ValidationService.java` | divergent (unlisted incoming edge); re-checked in source, see [factory-method.md](../../../../findings/factory-method.md) section E |
| `01-graph-ValidationService.png` | (same) | — (not in the checklist) | — (not predicted) | `BbbWebApiGWApp.scala` → `ValidationService.java` | divergent (unlisted incoming edge); same call already recorded in the Facade outcome ([facade.md](../../../../findings/facade.md) section E, D4) |
| `01-graph-ValidationService.png` | (same) | B2, B3 | Present B2: `ValidationService` → `Request`; Present B3: `ValidationService` → each of the 14 concrete products | `ValidationService.java` → `Request.java` and → the 14 concrete products (`CreateMeeting`, `EndMeeting`, `Feedback`, `GetJoinUrl`, `GuestWait`, `InsertDocument`, `JoinMeeting`, `LearningDashboard`, `MeetingInfo`, `MeetingRunning`, `SendChatMessage`, `SignOut`, `SimpleRequest`, `Stuns`) | convergent |
| `01-graph-ValidationService.png` | (same) | D2 | Ignore: D2 `ValidationService` → `GetChecksum`, `Checksum` | `ValidationService.java` → `GetChecksum.java` | expected exception |
| `01-graph-ValidationService.png` | (same) | — (not in the checklist) | — (not predicted) | `ValidationService.java` → `ChecksumValidationGroup.java`, `ParamsUtil.java` | not a checklist item (outgoing helpers, see section E) |
| `02-graph-new-ValidationService.png` | Same element with the "New" (instantiation) filter | B3, D2 | Present B3: `ValidationService` → each of the 14 concrete products; Ignore: D2 `ValidationService` → `GetChecksum`, `Checksum` | `ValidationService.java` creates the 14 concrete products and `GetChecksum.java`; nothing else | convergent |
| — | no screenshot of the products' incoming edges or of `ApiController`'s outgoing edges | B4, B5, C1, C2, C3, D1 | Present B4: concrete products → `RequestWithChecksum` / `RequestWithSession` → `Request` (inheritance); Present B5: `ContentTypeValidator` → `Request`; Absent C1: `ApiController` and any type outside `api.model.request` (except `ValidationService`, `ContentTypeValidator`) → any type in `api.model.request`; Absent C2: any type other than `ValidationService` → the 14 concrete products' constructors; Absent C3: `Request` / products → `ValidationService`; Ignore: D1 homonyms `CreateMeeting`, `EndMeeting`, `LearningDashboard`, `MeetingInfo` in `api.messaging.messages` / `api.domain` (check the FQN) | — | not checked |
| — | Spring XML is not parsed by SonarGraph | D4 | Ignore: D4 Spring XML | — | not checked |
| — | wildcard imports are not shown as such in a graph | D5 | Ignore: D5 wildcard import of `api.model.request.*` | — | not checked |

Note: the self-loop on `ValidationService.java` is a per-file self-dependency; the checklist does not list it.
