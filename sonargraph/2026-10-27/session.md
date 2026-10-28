# SonarGraph session — 2026-10-27

- **Date:** 2026-10-27 (screenshots provided by the user the same day).
- **Run by:** the user, manually. Claude has no access to SonarGraph; everything here comes from the screenshots in this folder or from the user's statements, labelled as such.
- **SonarGraph version:** Sonargraph 26.5.1.199, build date 2026-10-07. Licensor: hello2morrow GmbH (Copyright hello2morrow GmbH 2008-2026). Architect Edition.
- **Checklist followed:** [findings/sonargraph-session-2026-10-27.md](../../findings/sonargraph-session-2026-10-27.md). Its planned names (`sg-NN-*.png`) are replaced by the naming in [../README.md](../README.md).
- **Module analysed:** Core-JVM.

## Core-JVM source roots loaded (user's statement; no setup screenshot)

13 expected roots:

1. `bigbluebutton-web/grails-app/controllers`
2. `bigbluebutton-web/grails-app/services`
3. `bigbluebutton-web/grails-app/init`
4. `bigbluebutton-web/src/main/groovy`
5. `bbb-recording-imex/src/main/java`
6. `bbb-common-web/src/main/java`
7. `bbb-common-web/src/main/scala`
8. `akka-bbb-apps/src/main/scala`
9. `akka-bbb-fsesl/src/main/java`
10. `akka-bbb-fsesl/src/main/scala`
11. `bbb-common-message/src/main/java`
12. `bbb-common-message/src/main/scala`
13. `bbb-fsesl-client/src/main/java`

3 extra roots:

14. `akka-bbb-apps/target/scala-2.13/classes`
15. `bbb-common-message/target/scala-2.13/classes`
16. `bigbluebutton-web/pres-checker/src/main/java`

## Languages

- Ruby (`record-and-playback`) is **not parsed** (user's statement; no screenshot). The Chain of Responsibility example `BaseWorker` is therefore not checkable.
- TypeScript (`bigbluebutton-html5`) is not in the Core-JVM module, so the Observer example `ObservableStorage` is not checkable either.

## Counting note

SonarGraph counts dependencies per file, not per class.

A file name in a dependency table stands for every type declared in that file. For example, `MeetingsManagerActor.scala` in the Facade deps-out table is the `RegisterUser` case class declared there (see [findings/facade.md](../../findings/facade.md) section E).

## Contents

| Folder | Manifest | Files |
|---|---|---|
| `setup/` | [manifest](setup/manifest.md) | none |
| `patterns/facade-BbbWebApiGWApp/` | [manifest](patterns/facade-BbbWebApiGWApp/manifest.md) | 5 screenshots, 1 transcribed table |
| `patterns/adapter-OutMessageGatewayImp/` | [manifest](patterns/adapter-OutMessageGatewayImp/manifest.md) | 5 screenshots, 3 transcribed tables |
| `patterns/singleton-DataStore/` | [manifest](patterns/singleton-DataStore/manifest.md) | 3 screenshots, 1 transcribed table |
| `patterns/factory-method-ValidationService/` | [manifest](patterns/factory-method-ValidationService/manifest.md) | 8 screenshots (one table in 2 parts), 5 transcribed tables |
| `patterns/strategy-RecordingService/` | [manifest](patterns/strategy-RecordingService/manifest.md) | 4 screenshots, 3 transcribed tables |
| `architecture/` | [manifest](architecture/manifest.md) | 3 screenshots |
| `metrics/` | [manifest](metrics/manifest.md) | 8 screenshots (3 dashboard, 3 package I/A/D, 2 LCOM4), 1 transcribed table (100/100 rows), 2 derived charts, 2 photos of the user's hand LCOO calculation |

Not yet placed: one screenshot of a dependency graph (wide, 1997×129 px) whose labels cannot be read. It is waiting for the user to say which element it is centred on.

Observed in `architecture/01-graph-Core-JVM.png`: the extra root `bigbluebutton-web/pres-checker/src/main/java` does not appear as an element. Its only source file imports external libraries only (`bigbluebutton-web/pres-checker/src/main/java/org/bigbluebutton/prescheck/Main.java:3-13`). The two `target/` roots do appear: `bbb-common-message/target/scala-2.13/classes` at level 3, and `akka-bbb-apps/target/scala-2.13/classes` inside the level-3 cycle. The latter holds 1401 compiled akka-bbb-apps classes in this checkout.
