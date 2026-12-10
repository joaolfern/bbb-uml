- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram factory-method-AbstractOutboundPipelineFactory.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/factory-method-AbstractOutboundPipelineFactory.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Factory Method (GoF form), third-party (vendored FreeSWITCH ESL client), dormant in BBB | `AbstractOutboundPipelineFactory` (factory method `makeHandler`) | abstract Creator `AbstractOutboundPipelineFactory`; ConcreteCreator `SimpleHangupPipelineFactory`; Product `AbstractOutboundClientHandler` (abstract); ConcreteProduct `SimpleHangupOutboundHandler`; clients `getPipeline` (in the Creator), `SocketClient` (holds the abstract Creator), `SocketClientTest` (test) | abstract Creator `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundPipelineFactory.java:31`; abstract factory method `protected abstract AbstractOutboundClientHandler makeHandler()` `:50`; used by the Creator's own `getPipeline` (`:33`), which only adds the result to the pipeline (`:45`); Product `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/AbstractOutboundClientHandler.java:39` (abstract, extends `AbstractEslClientHandler`, itself a Netty `SimpleChannelUpstreamHandler`: `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/internal/AbstractEslClientHandler.java:60`); ConcreteCreator `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupPipelineFactory.java:26`, override `:30`, creation `return new SimpleHangupOutboundHandler()` `:32`; ConcreteProduct `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/example/SimpleHangupOutboundHandler.java:33` (public); client `SocketClient` holds the abstract Creator type (`bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/outbound/SocketClient.java:51`, `:53`) and hands it to Netty (`:66`); not imposed by Netty: Netty requires only `getPipeline` (`ChannelPipelineFactory`, `AbstractOutboundPipelineFactory.java:31`, `:33`), `makeHandler` is the ESL library's own hook (`:50`); third-party: `Copyright 2010 david varnes` (`AbstractOutboundPipelineFactory.java:2`), package `org.freeswitch.esl.client`; dormant in BBB: the only ConcreteCreator is in the `example` package and is instantiated only by `bbb-fsesl-client/src/test/java/org/freeswitch/esl/client/outbound/SocketClientTest.java:55`; grep `esl\.client\.outbound` / `SocketClient` (2026-10-21) finds no use outside bbb-fsesl-client; BBB's consumer akka-bbb-fsesl (dependency `akka-bbb-fsesl/project/Dependencies.scala:56`) uses inbound mode only (`akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ConnectionManager.java:34`) | confirmed (the pattern holds in the library; not presentable: no production ConcreteCreator, not project code) | no | [factory-method-AbstractOutboundPipelineFactory.puml](../diagrams/design-patterns/factory-method-AbstractOutboundPipelineFactory.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/factory-method-AbstractOutboundPipelineFactory.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
- The detection skill: `/home/joaolfern/dev/bbb-uml/.claude/skills/detect-factory-method/SKILL.md`. Read it first.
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
