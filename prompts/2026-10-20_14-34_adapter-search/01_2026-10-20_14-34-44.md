<!-- session: 3d265da8-6559-4060-8412-087bed22908e -->

/detect-adapter Targeted mode: I need one good, confirmed Adapter example, not a full inventory.

1. Screening (cheap): build a short ranked list of up to 8 candidates. Start from the rows in findings/facade.md rejected as "single-class wrapper" (e.g. OutMessageGatewayImp, InMsgBusGW, MessageSender, RedisPublisher), then add candidates found by name (Adapter, Wrapper, Translator) or by structure (implements one type, holds a field of an unrelated type). Prefer candidates central to the system and in project code, not third-party.
2. Verification: check candidates in rank order against the skill. Stop as soon as one is confirmed.
3. Write findings/adapter.md with the standard structure: Presented Example, Findings table (one candidate per row), Rejected Candidates (every candidate you verified and rejected, with the reason), and the screening list marked as unverified for the rest.
4. For the confirmed example: diagram diagrams/design-patterns/adapter-<ClassName>.puml following CLAUDE.md, and the snippet in findings/snippets/adapter-<ClassName>.md following the skill's Snippet section.
5. Run check_citations.py and the linter. Update the log. Do not commit.
If no candidate is confirmed after the 8, stop and report the best probable one and why it fell short.
