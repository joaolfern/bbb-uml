You are auditing one row of a reverse-engineering findings table for the BigBlueButton source code. Work independently and read-only.

Inputs:
- The row (with its table header) is copied verbatim below.
- Detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-chain-of-responsibility/SKILL.md (read it first).
- Repository root: /home/joaolfern/dev/joao/bbb-uml (all citations in the row are relative to it).

Rules:
- Read-only. Do not create, edit or move any file.
- Do not read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ except the detection skill file above (no findings, logs, diagrams, prompts or other skills).

Task:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (pattern classification and confidence) against the detection skill's signals, reject rules and confidence definitions.
3. Check whether the stated reason/description is true for this specific class or chain, not just plausible. Check each specific factual claim (who handles, who passes on, where it stops, assembly order, client call sites).
4. Return exactly one result:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason/description does not match the code (say which part).
   - `verdict-wrong`: the code contradicts the classification (pattern, framework-imposed label, or confidence level).
   - `evidence-invalid`: a citation does not show what the row claims (list each such citation and what it actually shows).
   Give a short explanation (at most ~150 words) and the `path:line` evidence you relied on. Also list any citation with a line offset, even if minor.

This row groups two central classes. By reproducible sampling, the class selected for audit is `AbstractOutboundPipelineFactory`. Focus on the row's claims about it (the outbound pipeline: its assembly, handlers and order, "example only", "only subclassed by SimpleHangupPipelineFactory"), and judge the row's verdict as it applies to that class. You may open the inbound files as needed for context.

Row (Findings table):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Chain of Responsibility (framework-imposed: Netty 3 `ChannelPipeline`; not a deliberate design) | `InboundPipelineFactory` (live) / `AbstractOutboundPipelineFactory` (example only) | upstream order: `EslFrameDecoder` (in-repo ESL library code; returns `null` and keeps the bytes until a full frame is read, else returns the decoded `EslMessage`, which Netty passes on) → `ExecutionHandler` (Netty; always passes on, on a pooled thread) → `InboundClientHandler` (in-repo ESL library code, extends `AbstractEslClientHandler`; terminal: handles events/replies, never passes on); `StringEncoder` (Netty) is downstream only (outgoing commands) | assembly and order: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundPipelineFactory.java:43-56`; outbound copy `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:31-48`, only subclassed by `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupPipelineFactory.java:26`; handlers: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/transport/message/EslFrameDecoder.java:49`, `:86`, `:139` (holds), `:149`, `:173` (passes decoded message); `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/AbstractEslClientHandler.java:51-52` (documented as the terminating handler), `:60`, `:71-91` (handles; no `sendUpstream` in the class), `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundClientHandler.java:46`, `:57`; client: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:110-120` (bootstrap installs the factory; Netty then feeds the first handler). The pass-along call itself is inside Netty (`ReplayingDecoder` forwarding the returned object), not in this repo, so it is not cited | probable (framework-imposed) | no | — |
