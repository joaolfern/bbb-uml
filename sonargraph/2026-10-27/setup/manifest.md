# Manifest — setup (2026-10-27)

Checklist: [findings/sonargraph-session-2026-10-27.md](../../../findings/sonargraph-session-2026-10-27.md) §1.

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| — | no screenshot provided | S1 Core-JVM roots | S1 Core-JVM module loads. Expected source roots (13): `bigbluebutton-web/grails-app/{controllers,services,init}`, `bigbluebutton-web/src/main/groovy`, `bbb-recording-imex/src/main/java`, `bbb-common-web/src/main/{java,scala}`, `akka-bbb-apps/src/main/scala`, `akka-bbb-fsesl/src/main/{java,scala}`, `bbb-common-message/src/main/{java,scala}`, `bbb-fsesl-client/src/main/java`. Note whether `bbb-common-message/target/scala-2.13/classes` is still loaded (on 2026-10-26 it added a 6th level). Screenshot `sg-01-setup-roots.png`. | user's statement only: 13 expected + 3 extra roots (listed in [session.md](../session.md)) | not checked |
| — | no screenshot provided | S2 Ruby parsed | S2 Ruby parsed? Ruby is not on Sonargraph's supported-language list, so 2.2 (`BaseWorker`) is expected to be not checkable. Confirm by looking for any element for `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb`. Screenshot `sg-02-setup-ruby.png`. If there is none, skip 2.2 and write "not checkable: Ruby not supported" in the results. | user's statement only: Ruby not parsed | not checked |
