# Singleton — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

## Presented Example
**`DataStore`** (bbb-common-web, used by bbb-recording-imex) — chosen as the presented example on 2026-10-20 (targeted search: the user asked to re-verify the pre-existing row against the rewritten `detect-singleton` skill first and present it if it held). Finding row: see `Presented = yes` below. Diagram: [singleton-DataStore.puml](../diagrams/design-patterns/singleton-DataStore.puml). Snippet: [snippets/singleton-DataStore.md](snippets/singleton-DataStore.md).

### SonarGraph checklist (for the user's manual run)
Status: checklist prepared 2026-10-20; SonarGraph graph of `DataStore.java` (all edges and "New" filter) provided by the user and recorded 2026-10-27 (section E). Dependency table of `DataStore.java` (file `03`) added to section E on 2026-10-28 from the [SonarGraph audit](audit-sonargraph-singleton.md).

**A. Elements to locate**

| Role | Element | Source |
|---|---|---|
| Singleton | `org.bigbluebutton.api.util.DataStore` (module bbb-common-web) | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19` |
| Shared resource held by the Singleton | Hibernate `org.hibernate.SessionFactory`, built from `org.hibernate.cfg.Configuration` | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:23`, `:31-38` |
| Clients (live) | `org.bigbluebutton.RecordingImportHandler`, `org.bigbluebutton.RecordingExportHandler` (module bbb-recording-imex) | see B1 |
| Client (dormant by default, see D1) | `org.bigbluebutton.api.service.impl.RecordingServiceDbImpl` (module bbb-common-web) | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21` |
| Client (test) | `org.bigbluebutton.RecordingStoreTest` (bbb-recording-imex, `src/test`) | see D2 |

**B. Dependencies expected to be PRESENT if the finding is correct**

| # | From → To | Evidence |
|---|---|---|
| B1 | `RecordingImportHandler`, `RecordingExportHandler` (and `RecordingServiceDbImpl`, D1) → `DataStore` (field of type `DataStore`, call to `getInstance()`) | `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:31`, `:35`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:35`, `:39` |
| B2 | `DataStore` → `DataStore` (self-dependency: static field of its own type, `new` in `getInstance()`) | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:24`, `:43` |
| B3 | `DataStore` → Hibernate `SessionFactory`, `Configuration` | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:5`, `:7`, `:23`, `:31` |
| B4 | Module bbb-recording-imex → module bbb-common-web | `bbb-recording-imex/pom.xml:71` |

**C. Dependencies expected to be ABSENT**

| # | From → To | Evidence (grep, 2026-10-20) |
|---|---|---|
| C1 | Any type other than `DataStore` → `DataStore` constructor (no other instantiation) | `grep -rn "new DataStore\b\|new DataStore(" --include=*.java --include=*.scala --include=*.groovy --include=*.xml .` from the repo root: only `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:43` |
| C2 | `DataStore` → any client (no back-dependency) | `DataStore` imports only `api.model.entity`, Hibernate, slf4j and `javax.persistence` (`bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:3-17`) |
| C3 | Spring bean definition of `DataStore` (the single instance is not framework-imposed) | `grep -rn "DataStore" --include=*.xml --include=*.groovy .`: no matches outside `docs-llm` |

**D. Known exceptions — expected in SonarGraph, not divergences**

| # | What SonarGraph will show | Why it does not contradict the finding | Evidence |
|---|---|---|---|
| D1 | `RecordingServiceDbImpl` → `DataStore` | A third client that also goes through `getInstance()` (drawn in the diagram); dormant by default: nothing instantiates it — `grep -rn "RecordingServiceDbImpl" --include=*.java --include=*.scala --include=*.groovy --include=*.xml .` (2026-10-20) finds it only in its own file (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`, `:23`, `:41`), and the Spring bean `recordingService` is `RecordingServiceFileImpl` (`bigbluebutton-web/grails-app/conf/spring/resources.xml:163`); it becomes live only if an operator edits that bean by hand, as the testing notes describe (`bbb-recording-imex/README.md:53`). The edge is real in the code even though the class does not run by default | `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:38`, `:42`; `bigbluebutton-web/grails-app/conf/spring/resources.xml:163`; `bbb-recording-imex/README.md:53` |
| D2 | `RecordingStoreTest` → `DataStore` | Test client; also uses `getInstance()` only | `bbb-recording-imex/src/test/java/org/bigbluebutton/RecordingStoreTest.java:27`, `:34` |
| D3 | `RecordingImportHandler` → `RecordingImportHandler` and `RecordingExportHandler` → `RecordingExportHandler` self-dependencies | The two clients are themselves lazy singletons (unverified, see Screening Candidates); not part of this finding | `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:30`, `:39-43`; `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:34`, `:43` |

**E. Results** (user's SonarGraph run, provided 2026-10-27: graph of `DataStore.java`, all edges and with the "New" filter, and its incoming and outgoing dependency tables, complete)

Evidence files: [sonargraph/2026-10-27/patterns/singleton-DataStore/](../sonargraph/2026-10-27/patterns/singleton-DataStore/manifest.md): `01-graph-DataStore.png`, `02-graph-new-DataStore.png`, `03-deps-in-out-DataStore.png` (`.tsv`). Table `03` was added on 2026-10-28 from the [SonarGraph audit](audit-sonargraph-singleton.md).

| # | Observed | Outcome |
|---|---|---|
| B1 | `01`, `03` Incoming (complete): 3 clients → `DataStore`: `RecordingExportHandler`, `RecordingImportHandler`, `RecordingServiceDbImpl` | convergent |
| B2 | `01`: self-loop on `DataStore.java`; `02`: the self-loop is the only instantiation edge | convergent |
| B3 | `03` Outgoing: `DataStore` → `SessionFactory`, `Configuration` (`Aggregated 9` each, External [Java]; FQNs from the imports `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:5`, `:7`) | convergent |
| C1 | `02` ("New" filter): only `DataStore` creates `DataStore`; `03` limits the incoming files to the 3 clients | convergent |
| C2 | `01`, `03` Outgoing (complete): Core-JVM outgoing edges only to the entities `CallbackData`, `Metadata`, `PlaybackFormat`, `Recording`, `Thumbnail`; none to a client | convergent |
| D1 | `01`, `03`: `RecordingServiceDbImpl` → `DataStore` (`Aggregated 13`) | expected exception |
| unlisted | `01`, `03`: `DataStore` → `Recording`, `Metadata`, `PlaybackFormat`, `Thumbnail`, `CallbackData` | unlisted, no effect: Hibernate entity classes (`bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:33-37`), not clients |
| B4 | no module-level screenshot. In this model bbb-recording-imex and bbb-common-web are source roots of the one module Core-JVM, not modules, and `03` does not show which root a file belongs to | not checked |
| C3 | Spring XML not parsed | not checked (verified in source only) |
| D2 | test sources not loaded in Core-JVM (`03` Incoming has no `RecordingStoreTest` row) | not checked |
| D3 | clients' own self-loops not shown | not checked |

**Verdict and confidence unchanged: Singleton, confirmed.**

## Screening Candidates
Screening was not run: per the user's instruction (2026-10-20), the pre-existing `DataStore` row was re-verified first and confirmed, so the search stopped there. Candidates noticed while tracing `DataStore`'s clients (unverified, not findings):

| Rank | Candidate | Why it looks like the pattern | Status |
|---|---|---|---|
| — | `RecordingImportHandler` | `private static RecordingImportHandler instance` (`bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:30`), private ctor (`:34`), lazy `getInstance()` (`:39`) | unverified |
| — | `RecordingExportHandler` | `private static RecordingExportHandler instance` (`bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:34`), private ctor (`:38`), lazy `getInstance()` (`:43`) | unverified |

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Singleton (GoF), deliberate | `DataStore` | clients `RecordingImportHandler`, `RecordingExportHandler` (live), `RecordingServiceDbImpl` (dormant); shared resource Hibernate `SessionFactory` | declaration `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19`; mechanism: static self-typed field `:24`, private ctor `:26` (opens the `SessionFactory`, `:27`, `:31-38`); access point `getInstance()` `:41-46` (lazy, creates on first call `:42-43`); concurrency: none — unsynchronized check-then-act at `:42-43`, so two threads could each build a `SessionFactory`; in practice the only live caller is the single-threaded CLI `RecordingApp.main` (`bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:11`, no `Thread`/`Executor`/`synchronized` in `bbb-recording-imex/src/main`); clients via the access point: `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35`, `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:39`, `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:42` (dormant by default: nothing instantiates it — `grep -rn "RecordingServiceDbImpl" --include=*.java --include=*.scala --include=*.groovy --include=*.xml .` (2026-10-20) finds it only in its own file (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`, `:23`, `:41`), and the Spring bean `recordingService` is `RecordingServiceFileImpl` (`bigbluebutton-web/grails-app/conf/spring/resources.xml:163`); it becomes live only if an operator edits that bean by hand, as the testing notes describe (`bbb-recording-imex/README.md:53`)); no other instantiation: `grep -rn "new DataStore\b\|new DataStore(" --include=*.java --include=*.scala --include=*.groovy --include=*.xml .` → only `DataStore.java:43`; not a Spring bean (no XML/Groovy reference) | confirmed (re-verified against the rewritten skill 2026-10-20) | yes | [singleton-DataStore.puml](../diagrams/design-patterns/singleton-DataStore.puml) |

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
