# Chain of Responsibility — Findings

Part of the BigBlueButton reverse-engineering study. Summary and status: [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md).

## Presented Example
Not chosen yet. SonarGraph check: not run (only the presented example is checked).

## Findings

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Chain of Responsibility (framework-imposed: Netty) | `InboundPipelineFactory` / `AbstractOutboundPipelineFactory` | `StringEncoder` → `EslFrameDecoder` → `ExecutionHandler` → `AbstractEslClientHandler` subclass | `bbb-fsesl-client` `getPipeline()` methods (line numbers not recorded) | hypothesis (pre-rework, not re-verified) | no | — |

## Rejected Candidates

| Candidate | Pattern | Reason | Evidence |
|---|---|---|---|
