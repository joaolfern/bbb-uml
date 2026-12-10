- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram chain-of-responsibility-InboundPipelineFactory.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/chain-of-responsibility-InboundPipelineFactory.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Chain of Responsibility (framework-imposed: Netty 3 `ChannelPipeline`; not a deliberate design) | `InboundPipelineFactory` (live) / `AbstractOutboundPipelineFactory` (example only) | inbound upstream order: `EslFrameDecoder` (in-repo ESL library code; returns `null` and keeps the bytes until a full frame is read, else returns the decoded `EslMessage`, which Netty passes on) → `ExecutionHandler` (in-repo copy of Netty's class, vendored under `internal.debug`; always passes on: queues a `ChannelEventRunnable` that calls `ctx.sendUpstream(e)` on a pooled thread) → `InboundClientHandler` (in-repo ESL library code, extends `AbstractEslClientHandler`; terminal: handles events/replies, never passes on); client `Client` (bootstrap installs the factory). Outbound (example only): same order, but the decoder is `EslFrameDecoder(8092, true)` (treats headers as body lines) and the terminal handler is the one returned by the abstract `makeHandler()`, an `AbstractOutboundClientHandler` (extends `AbstractEslClientHandler`; `SimpleHangupOutboundHandler` in the only subclass); client `SocketClient` (bootstrap installs the factory; only used in a test). `StringEncoder` (Netty) is downstream only (outgoing commands) in both | assembly and order: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundPipelineFactory.java:43-56`; outbound `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:31-48` (encoder `:37`, decoder `:39`, executor `:41-42`, `makeHandler()` `:45`, declared `:50`), only subclassed by `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupPipelineFactory.java:26`, `:30-32` (returns `SimpleHangupOutboundHandler`); handlers: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/transport/message/EslFrameDecoder.java:49`, `:86`, `:139` (holds), `:149`, `:173` (passes decoded message); `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/debug/ExecutionHandler.java:54` (`@author The Netty Project`), `:62`, `:92-94` (queues `ChannelEventRunnable`), imported by `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundPipelineFactory.java:18` and `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:18`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/AbstractEslClientHandler.java:51-52` (documented as the terminating handler), `:60`, `:71-91` (handles; no `sendUpstream` in the class), `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/InboundClientHandler.java:46`, `:57`; `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundClientHandler.java:39`; pass call: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/debug/ChannelEventRunnable.java:76` (`ctx.sendUpstream(e)`); clients: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/inbound/Client.java:110-120` (inbound); `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:53`, `:66` (outbound), used only by `bbb-fsesl-client/src/test/java/org/freeswitch/esl/client/outbound/SocketClientTest.java:55`. The decoder's own hand-off (Netty's `ReplayingDecoder` forwarding the returned object) is inside Netty, not in this repo | confirmed (framework-imposed) | no | [chain-of-responsibility-InboundPipelineFactory.puml](../diagrams/design-patterns/chain-of-responsibility-InboundPipelineFactory.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/chain-of-responsibility-InboundPipelineFactory.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
- The detection skill: `/home/joaolfern/dev/bbb-uml/.claude/skills/detect-chain-of-responsibility/SKILL.md`. Read it first.
- Read access to the BigBlueButton source in `/home/joaolfern/dev/bbb-uml/bbb-source/`. All `path:line` citations in the row and in the diagram are relative to `bbb-source/`. The diagram header may declare abbreviations (e.g. `'   AB = path/to/dir`, used as `AB/File.ts:12`).

Do not read any other file of the analysis repository (findings/, the log, prompts/, plans/, other diagrams, snippets). Do not edit anything.

## Task
Check that every element and arrow in the `.puml` matches the row and the cited code:
1. Every element (class, interface, operation, attribute, package/group) and every relationship has a `' evidence: path:line` comment directly above it.
2. Open each cited location (and enough surrounding code to judge it) and check that it shows that element or relationship: the class/function exists there, the operation signature and return type match, the arrow kind is right (realization vs inheritance vs association vs dependency vs «create»), the multiplicity/visibility drawn matches the code.
3. Nothing drawn contradicts or goes beyond the row (e.g. participants, clients or claims not in the row, or a role the code does not support). Also check that pattern participants and clients named in the row are drawn, or listed as `' omitted:` with a reason, and that any "N of M shown" count matches the comments.
4. Check the drawn structure against the detection skill's signals and reject rules for this pattern.

## Output
Return one overall result for the diagram:
- `holds`: every element and arrow is supported by the code and the row.
- `reason-imprecise`: the diagram supports the verdict, but some element, label, signature or arrow does not match the code exactly.
- `verdict-wrong`: the drawn structure, as checked in the code, contradicts the pattern classification.
- `evidence-invalid`: an evidence citation does not show what is drawn (wrong file/line, or line off).

Then list each element or arrow that fails, one per line: what is drawn, the cited `path:line`, what the code actually shows (with the correct `path:line`), and a proposed fix. If nothing fails, say so. End with a 1–3 sentence explanation of the overall result, with `path:line` evidence. Keep the report under 500 words.
