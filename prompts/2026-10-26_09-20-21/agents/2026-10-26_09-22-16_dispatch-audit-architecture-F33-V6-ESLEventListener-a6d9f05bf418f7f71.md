Agent prompt: Read the file /tmp/claude-1000/-home-joaolfern-dev-joao-bbb-uml-docs-llm/fdb8221d-8029-4763-b40d-ec8141064be8/scratchpad/audit/F33-V6-ESLEventListener.md and follow its instructions exactly. It contains the finding to audit and your full task. Reply in the format it specifies.

--- Contents of F33-V6-ESLEventListener.md ---

# Finding to audit (Module level, Violations table, row 7)

Copied verbatim from the findings file:

| Type | From → To | Evidence |
|---|---|---|
| V6 inheritance from a lower layer | `akka-bbb-fsesl/src/main/java` → `bbb-fsesl-client/src/main/java` | `akka-bbb-fsesl/src/main/java/org/bigbluebutton/freeswitch/voice/freeswitch/ESLEventListener.java:19` implements `bbb-fsesl-client/src/main/java/org/freeswitch/esl/client/IEslEventListener.java:37` |

## Your task
You are independently auditing one finding from an architecture-style analysis of BigBlueButton.

- Repository root (read-only): `/home/joaolfern/dev/joao/bbb-uml`. Every path in the finding is relative to it.
- Detection skill (definitions, signals, violations, confidence rules): `/home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/analyze-architecture-style/SKILL.md`. Read it first.
- Independence: do NOT read anything else under `docs-llm/` (no `findings/`, `REVERSE_ENGINEERING_LOG.md`, `prompts/`, `diagrams/` other than a file named below). Exception: if the finding cites a command `python3 scripts/jvm_root_deps.py ...`, you may read and run `docs-llm/scripts/jvm_root_deps.py` from `docs-llm/`, but judge its output against the source code.
- Do not create or modify any file.

Steps:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict/classification against the skill's signals and violations.
3. Check whether the stated reason is true for this specific case, not just plausible. Where the finding claims absence ("none", "never", "no ..."), search the repository for counter-examples.
4. Return exactly one result, with a short explanation (at most ~200 words) and `path:line` evidence:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason (or a detail of it, e.g. a count or a named participant) does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the finding claims (name the citation).
   Optional refinements that are not errors may be listed separately after the result.

Format your reply as:
RESULT: <one of the four>
EXPLANATION: ...
EVIDENCE: `path:line`; ...
