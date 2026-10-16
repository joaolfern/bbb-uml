# Singleton — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

## Presented Example
Not chosen yet. SonarGraph check: not run (only the presented example is checked).

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Singleton (GoF) | `DataStore` | `RecordingImportHandler`, `RecordingExportHandler` (clients); Hibernate `SessionFactory` | `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:24` (static instance), `:26` (private ctor), `:41` (`getInstance()`, lazy, unsynchronized); clients `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35`, `RecordingExportHandler.java:39`; `RecordingServiceDbImpl.java:42` is not wired in Spring (dormant) | confirmed (re-verified 2026-10-16) | no | — |

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
