# Handoff — 2026-12-09 22:05: apply the 2026-12-09 diagram-audit fixes

Written by the main session on claude-opus-5-5, account 1, branch `refactor`, session `ea26533b-53dd-4e69-a91a-5b1aa7c1550c`. Previous handoff: [2026-12-09_21-53_audit-confirmed-diagrams.md](2026-12-09_21-53_audit-confirmed-diagrams.md).

## Where things stand
- **User decisions (this session):** apply **all** proposed fixes. Per-call successor convention for framework chains: **parameter dependency**. The successor is drawn as a dependency from the Handler to the type of its `next`/`forward` parameter (`ApolloLink ..> NextLink`, `RequestHandler ..> NextFunction`). It replaces the `0..1 successor` self-associations. `BaseWorker` keeps its real `successor` field.
- **Applied** in all five patterns. Each `findings/audit-<pattern>.md` 2026-12-09 section now has a "Proposed fixes (applied 2026-12-09)" heading with a dated **Applied:** note.
  - Diagrams: 23 `.puml` changed (Singleton 12, Adapter 6, Factory Method 1, CoR 3, Observer 1) and re-rendered to `diagrams/rendered/*.svg`. I opened every image: no overlaps.
  - Rows: `findings/singleton.md` (DatabaseConnection 52, ClientSettings 18 + drawn clients, VoiceApp 8 clients with call lines, registry maps exported, Settings 45 in the row and the intro, ConnectionStatus grep scoped) and `findings/adapter.md` ("15" → 14 operations, three places).
  - Log: Current Status line, the five Patterns Summary lines ("all proposed fixes applied 2026-12-09"), Next Steps 0d marked done, Latest handoff.
- **Counts re-verified from source before rendering:**
  - AudioManager: 72 members besides the constructor.
  - ConnectionStatus: 38 public methods.
  - VoiceApp: 25 operations.
  - Auth: 12 accessor properties and 6 operations.
  - `BaseAudioBridge`: 10 operations.
  - `LiveKitAudioBridge`: 52 operations.
  - Partial member lists now show "N of M … shown" in rendered text, as a class-body separator (`.. N of M operations shown ..`).
- **Additional choices:**
  - `SFUAudioBridge.setInputStream` is drawn `: Promise | null`, not just `Promise`, because it returns `null` without a broker (`sfu-audio-bridge.js:135`).
  - The GrahqlSubscriptionStore client is now the class `AudioManager`, quoted in PlantUML.
- **Checks:**
  - `check_citations.py`: 0 problems on all five pattern files and their diagrams.
  - The audit files keep their earlier 6 (adapter) and 2 (CoR) problems. They come from older sections; the new notes add none.
  - `lint_puml.py`: 5 problems, all role-label confirmations (`adaptee` and `successor` in OutMessageGatewayImp and BaseWorker). They are older than this session, and the roles name pattern participants.
  - Viewer: `make viewer-excerpts`, `make viewer`, `npm run check` pass. The one unresolved excerpt path (`scripts/jvm_root_deps.py`) is an older citation.
- **Commits:**
  - `fix[docs]: apply diagram audit fixes` holds the content and this handoff.
  - `build[viewer]: viewer bundle` is rebuilt after it, so the footer names a clean commit.
- **Not audited:** the applied fixes themselves, especially the new CoR convention and the drawn Netty superclasses.
- **Still pending from the user:** Next Steps 0b (Observer presented example) and 0c (Adapter presented example), both due Tue 12-08 and now overdue. 0 and 0a are unchanged.

## How it ran (lessons)
- The pasted prompt again left `<1/2>`, `<list>` and the convention unfilled. I asked once with AskUserQuestion, covering all three. Fill them in before pasting.
- PlantUML rejects `class AudioManager as C3` inside a package. Quote the name: `class "AudioManager" as C3`.
- `check_citations.py` resolves a bare `:N` against the last full path on the line. Write the full path in audit notes whenever the file changes.
- Bulk edits ran through small Python scripts with `assert s.count(old)==1`. No edit applied silently to the wrong place.

## Next session prompts

### Verify the applied fixes (account 1 or 2)
```
This is account <1/2>. Latest handoff: plans/handoffs/2026-12-09_22-05_apply-diagram-audit-fixes.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: independently check the diagram-audit fixes applied on 2026-12-09 (the "Applied:" notes in the 2026-12-09 sections of findings/audit-{singleton,adapter,factory-method,chain-of-responsibility,observer}.md). This session did not apply them.
- For each changed diagram, re-open the cited source lines and confirm the change matches the code; pay special attention to the CoR parameter-dependency convention (ApolloLink, ExpressApp) and the Netty superclasses added to chain-of-responsibility-InboundPipelineFactory.puml.
- Use one fresh Opus subagent per pattern; save each dispatch prompt under this session's prompts/<session>/agents/ with the header (agent-type, model, effort, account).
- Record the result as a dated line under each "Applied:" note; fix only evidence-invalid items, list the rest.
- Run python3 scripts/check_citations.py and python3 scripts/lint_puml.py; rebuild the viewer if any diagram changes.
Then write the handoff and commit.
```
