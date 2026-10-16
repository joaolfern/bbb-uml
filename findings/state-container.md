# State container / aggregate (not GoF) — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

## Presented Example
Not chosen yet. SonarGraph check: not run (only the presented example is checked).

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| State container / aggregate (not GoF) | `LiveMeeting` | ~19 state models; `RunningMeeting` (creator); `MeetingActor` + 196 handler traits via self-type `val liveMeeting: LiveMeeting` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/LiveMeeting.scala`; instantiated at `RunningMeeting.scala:60` | hypothesis (pre-rework, not re-verified) | no | — |

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
