# State — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

## Presented Example
None (no findings yet).

## Findings

None — no genuine State (GoF) occurrence found yet.

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
| `VoiceConfActor` / `VoiceConfState` | State (GoF) | Pre-rework: state `case object`s have no behaviour; transitions are decided by the actor via Akka FSM `goto(...)`, not by the state classes (user-defined State vs. Strategy criterion). Framework-imposed FSM. | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/voiceconf/VoiceConfActor.scala` (line numbers not recorded) |
