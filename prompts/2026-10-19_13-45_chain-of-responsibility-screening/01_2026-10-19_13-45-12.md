<!-- session: e4a59d1e-01ab-4433-bb47-a342465e771e -->

/detect-chain-of-responsibility

Phase 1 (screening, whole repository, all subsystems): find candidates using only structural signals — handler interfaces with one method, `next`/successor fields, lists of handlers iterated in order, calls like `next.handle`, `chain.proceed`, `next()`. Do NOT verify in depth. Write a ranked candidate list to findings/chain-of-responsibility.md (class, subsystem, signal, path:line), ranking higher project-owned chains central to the system.

Phase 2 (verification): apply the full skill to the top 5 candidates only. Stop early if 2 are confirmed. Label Netty pipelines and other framework chains as framework-imposed.

The Netty pipeline in bbb-fsesl-client is already recorded as a framework-imposed hypothesis; verify it as one of the 5 so its row gets line numbers. Then write one diagram for the best confirmed/probable example (with evidence comments).
