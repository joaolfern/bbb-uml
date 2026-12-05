# Handoff — 2026-12-05 17:59, after the Singleton full search

Written by: session `32cf1edd-b3ae-42d2-baea-eaaa22c542eb` (account 1, claude-opus-5-5), prompts in [prompts/2026-12-05_13-29_singleton-search-milestones-m1-m7/](../../prompts/2026-12-05_13-29_singleton-search-milestones-m1-m7/).

## Where things stand
- Done on account 1 today: Observer (`4adb445e24`), Factory Method (`1730d76011`), Strategy (`03b299c89c`) and now Singleton (this session's commit, `feat[docs]: full singleton search`). Singleton was scheduled for Tue 12-08.
- Singleton result ([findings/singleton.md](../../findings/singleton.md)): 15 confirmed (the existing `DataStore` + 14 new), 14 probable, 47 rejections, 0 screened candidates unverified.
  - The only deliberate confirmed rows are `DataStore` and html5 `Settings` (a module-private class behind the lazy `getSettingsSingletonInstance()`, 46 client files).
  - The 13 other confirmed rows are language-imposed: 4 Scala `object`s (`DatabaseConnection`, `ClientSettings`, `ColorPicker`, `VoiceApp`) and 9 ES module instances (7 html5 classes, the shared-notes `config` module and the `common/singleton.ts` registry).
  - `RecordingImportHandler` / `RecordingExportHandler`: probable (deliberate, one client class `RecordingApp`). Open Threads lead `GetConfig` (`sync.Once`): probable.
  - Downgrades from agent grades: `GetConfig` (exported type `Config`, so the constructor is not restricted), `hocuspocus` and the `pg` pool (third-party classes with public constructors).
- Presented example: `DataStore` is kept. html5 `Settings` is the closest alternative but not clearly better (JavaScript, SonarGraph cannot check it), so **nothing to decide for Singleton**. Still pending from the user by Tue 12-08: Observer `TimerSingleton` vs `ObservableStorage`, and Factory Method `createGeoObject` vs `ValidationService`.
- Not audited yet: the Singleton full-search rows (28 new + 47 rejections), plus the Strategy, Observer and Factory Method items in earlier handoffs.
- Log: milestones GF1–GF10 ticked, Patterns Summary line and Current Status updated, Open Threads lead `GetConfig` resolved, Technical Debt entry added (unsynchronised `var`s in `ColorPicker`/`VoiceApp`, second `ActorSystem` in `DatabaseConnection`, `ServiceUtils` and `Boot.eventBus` static access, 11 independent config loads in record-and-playback).
- No diagram changed; `check_citations.py findings/singleton.md diagrams/design-patterns/singleton-*.puml`: 0 problems.

## How it ran (repeat this / avoid this)
- No Workflow tool: 7 parallel background `Agent` calls (`general-purpose`, `model: opus`). All 7 hit the account usage limit within 2 minutes, before reporting. After the reset they were resumed with `SendMessage` to each agent ID ("continue from where you stopped"); that kept their transcripts and avoided a re-dispatch. Do the same if it happens again; do not launch new agents.
- Dispatch files were written from the same text sent and then checked byte-for-byte against the first message of each `subagents/agent-<id>.jsonl` (all 7 matched). Actual model: `pickedEffortModel` = claude-opus-5-5 for all 7.
- The Stop hook renamed the session folder from `_untitled` mid-session; links written before that had to be rewritten (`sed` over the log). Write links only after the first turn ends, or re-check them before committing.
- Agents graded language-imposed singletons inconsistently. One rule was applied across all of them: confirmed only when no other module can build a second instance (module-private class, factory or state); a module instance of a public or third-party class is probable.
- `check_citations.py` attaches a bare `:N` to the last full path in the cell; after a client citation, a grep result like "only `:1632`" pointed into the wrong file. Write full paths in grep results.
- Rows were generated from a Python list (`f(...)`, `r(...)`) and appended with a script; f-strings need `{{` for literal braces in grep patterns.

## Next session prompts

### Account 1 (or 2, whichever has quota): Composite full search (plan: Tue 12-08)
```
This is account 1. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/2026-12-05_17-59_after-singleton-search.md.

Task: full repo-wide Composite search, using the Facade method (log section "Milestones — Facade search").
- Use a workflow (if no Workflow tool is available, 7 parallel background Agent calls). Same 7 subsystem milestones M1–M7 with the same SCOPE hints; reuse the M8 ruled-out list.
- Every agent runs on Opus (set model explicitly). Each one reads .claude/skills/detect-composite/SKILL.md and returns rows in its evidence/confidence format.
- Before dispatching: add "Milestones — Composite search (full)" to the log, with a Model column.
- Save each dispatch prompt (header: agent-type, model, effort, account, workflow run ID) under this session's prompts/<session>/agents/.
- Keep the existing rows in findings/composite.md (8 rejections of the targeted search). Re-check any unverified screened candidates too.
- Verify every reported finding yourself (cited declaration + one delegating call) before accepting it.
- Keep the rejected Frame as the presented example unless a clearly better one appears; flag it to me if one does.
- Finish with: findings/composite.md rows, the Patterns Summary line updated, and
  python3 scripts/check_citations.py findings/composite.md diagrams/design-patterns/composite-*.puml
- Then write the handoff and commit. Do not audit in this session.
```

### Account 2: State full search (plan: Mon 12-07)
Use the account 2 prompt in [2026-12-05_13-24_after-strategy-search.md](2026-12-05_13-24_after-strategy-search.md), replacing the latest-handoff path with this file.

### Account 3: Singleton audit (plan: Wed 12-09), fresh session
```
This is account 3. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/2026-12-05_17-59_after-singleton-search.md.

Task: run the audit-findings skill on findings/singleton.md (fresh session; this session did not produce the rows).
- Every subagent runs on Opus (set model explicitly); save each dispatch prompt with the header (agent-type, model, effort, account, workflow run ID) under this session's prompts/<session>/agents/.
- The sample must cover the rows added on 2026-12-05: the deliberate `Settings` row, the 2 recording-imex probable rows, `GetConfig` (downgraded to probable for its exported type), at least 3 language-imposed confirmed rows (one Scala object, one html5 module instance, one shared-notes module) and the downgraded `hocuspocus`/`pg` pool rows, plus a sample of the 47 rejections (at least one per subsystem GF1–GF7). Check that the grading rule for language-imposed rows (confirmed only if no other module can build an instance) is applied consistently.
- Write findings/audit-singleton.md as the skill says (append a new dated section; keep the 2026-10-20 audit), update the Singleton line in the log's Patterns Summary with the audit counts and the model of this session.
- Report problems only; do not fix rows.
- Then write the handoff and commit.
```
For the Strategy, Observer and Factory Method audits, use the account 3 prompts in [2026-12-05_13-24_after-strategy-search.md](2026-12-05_13-24_after-strategy-search.md) and [2026-12-05_13-09_after-factory-method-search.md](2026-12-05_13-09_after-factory-method-search.md), replacing the latest-handoff path with this file.
