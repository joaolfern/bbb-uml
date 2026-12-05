<!-- session: c3b93666-33bb-4892-8187-340ba3690fa1 -->

/find-pattern-example strategy

Before screening, verify these two existing candidates in this order:
1. AudioManager with its bridges (SFUAudioBridge, LiveKitAudioBridge, SIPBridge, all extending BaseAudioBridge), already analysed as "Strategy, not State" in findings/state.md (Rejected Candidates, AudioManager.bridge). Reuse that evidence and check it against detect-strategy: Context field of the abstract type, delegation, the point of choice (loadBridges / configuration), and whether it can change during execution.
2. RedirectValidator, the hypothesis row already in findings/strategy.md.

If one is confirmed, make it the presented example and stop. If AudioManager is confirmed, link its row to the State rejection in findings/state.md and vice versa, so both files tell the same story. If neither is confirmed, record why under Rejected Candidates and continue with the normal screening.

For the presented example: diagram diagrams/design-patterns/strategy-<ClassName>.puml (Context with its field of the Strategy type, the Strategy type, every concrete strategy, the client that chooses the strategy), snippet, and SonarGraph checklist, as for the other patterns. Reuse the existing state-rejected-AudioManager diagram's evidence comments where they apply, but make a new diagram.
