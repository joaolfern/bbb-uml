# Handoff — 2026-12-07 11:43, after the CoR and Adapter full-search audits

Written by: session `a67bb921-3b55-488c-9999-c4685d32fb30` (account 1, claude-opus-5-5), serving input `04` ("can you run these sessions?"). Prompt folder: `prompts/2026-12-07_08-56_session-handoff-preparation/`. Previous handoff: [2026-12-07_09-17_status-check.md](2026-12-07_09-17_status-check.md).

## Where things stand
- **Merged.** `refactor` was fast-forwarded to `adapter-full-search` (`f7a423fcc2`) and pushed, as the user approved. This session's commit is on `refactor`.
- **CoR and Adapter full-search audits are done.** This session did not produce those rows (they came from session `db11cea9-…`), so all 8 searched patterns are now audited.
  - All 40 auditors were fresh Opus subagents; every one ran on claude-opus-5-5 (`pickedEffortModel`).

    | Pattern | Audited | Result | Audit section |
    |---|---|---|---|
    | CoR | 16 rows + diagram | 14 holds, 1 reason-imprecise (diagram), **2 evidence-invalid** (line offsets only) | [audit-chain-of-responsibility.md](../../findings/audit-chain-of-responsibility.md#audit--chain-of-responsibility-full-search-rows-2026-12-07) |
    | Adapter | 22 rows + diagram | 17 holds, 6 reason-imprecise (wording, plus the diagram) | [audit-adapter.md](../../findings/audit-adapter.md#audit--adapter-full-search-rows-2026-12-07) |

  - **CoR: two citation fixes await approval.**
    - `BigBlueButtonActor` rejection: change lookup `:162` to `:164`.
    - `MeetingActor` rejection: change `:861` to `:860`.
    - Every rejection verdict holds. The skill recommends auditing **3 more Rejected rows**; this is not done yet.
  - **CoR `BaseWorker` diagram fixes (optional):**
    - Draw `schedule_next_step` as public.
    - Fix the `Resque ..> BaseWorker` evidence, which cites the callee.
    - Resolve `keep_meeting_events`: it points at the omitted `EventsWorker`.
    - Write `...` for rap-starter's parameters.
    - Attach or remove the dangling evidence comments at puml lines 143–146.
  - **Adapter: wording fixes await approval.**
    - Rows `FreeswitchConferenceEventListener` and `VoiceConferenceService`: "15" → "14" operations.
    - `LiveKitAudioBridge`: drop the clause that room events are turned back into callback statuses.
    - `SIPBridge` rejection: narrow "every method passes through".
    - `publish` rejection: drop the `RedisPublisher`/`MessageSender` alias.
  - **Adapter presented diagram: three points for the user.**
    - Return types and spaced colons are missing.
    - `Boot` calls the adaptee's `subscribe`, which makes it a client under the current rule. It was omitted by a 2026-10-28 decision.
    - `LookupClassification` is not drawn.
  - **Adapter checks requested by the prompt:**
    - Every confirmed row has a cited client that goes through the Target.
    - The audio-bridge rows agree with `strategy.md`.
- **Log updated:**
  - Patterns Summary lines for CoR and Adapter now carry the audit counts.
  - The Tue and Wed audit checklist items are `[x]`.
  - Backlog items 7 and 8 are updated.
- **`check_citations.py`:**
  - Both findings files and their presented diagrams: 0 problems.
  - Both audit files: only problems already present in their older sections (2 in the CoR file, 6 in the Adapter file).
- **Still open:**
  - User decisions due Tue 12-08: Observer `TimerSingleton`, Factory Method `createGeoObject`, State tldraw slide, Adapter `FreeswitchConferenceEventListener`.
  - Approving the audit fixes: Strategy EDL lines, State diagram, CoR citations, Adapter wording.
  - The CoR 3-row follow-up.
  - SonarGraph checks (user): Observer, CoR, Facade B2/C2.
  - Diagram viewer (planned for Mon 12-07, not started).
  - Backlog 0a and the lint/re-render pass (Wed 12-09).
  - Presentation update.

## How it ran
- **`bbb-source/` was missing.** This checkout is a new path (`~/dev/joao/bbb-uml`), so `scripts/clone_bbb_source.sh` had to run first.
  - The first fetch stalled at 31 MB for 16 minutes. It was killed and restarted; the retry finished in about 2 minutes.
  - Watch for this: monitor the pack size and restart after about 2 minutes without growth.
  - Do not `pkill -f` a pattern that appears in your own shell command; it kills the shell.
- **The prompt widened the sample beyond the skill's minimum.** Each widening and its seeded command is recorded in the audit sections.
  - CoR: screened ranks, the ErrorBoundary override, and one row per RF subsystem.
  - Adapter: both Lettuce rows, ranks 6–8, the PresentationVideoSource near-miss, and one row per AF subsystem.
  - For the per-subsystem picks, `randint` ran over the `findings/*.md` line block of each subsystem.
- **One shared instructions file plus one row file per agent** kept the 40 prompts to two lines each. A small generator (`mkd.py`, in the scratchpad) inlined both files into every dispatch record. Records: `04_2026-12-07_11-37-30_dispatch-audit-chain-of-responsibility-*` and `04_2026-12-07_11-38-43_dispatch-audit-adapter-*`. The stamps come from each subagent transcript's first timestamp.
- **Fix the checker's confusion before committing.** Verification lines in audit files must use full paths: `check_citations.py` attaches a bare `:NN` to the previous file, and it reports bare basenames as ambiguous.
- Every subagent finished in 25–60 s.

## Next session prompts

### Any account: apply the approved audit fixes
```
This is account <N>. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/2026-12-07_11-43_after-cor-adapter-audits.md (work on branch refactor).

Task: first ask me which of the pending audit fixes I approve, listing them from findings/audit-strategy.md (EDL Procs lines), findings/audit-state.md (AudioManager diagram), findings/audit-chain-of-responsibility.md (2026-12-07 section: two citation fixes, BaseWorker diagram) and findings/audit-adapter.md (2026-12-07 section: wording fixes, OutMessageGatewayImp diagram points). Then apply only the approved ones.
- When a finding row changes, update its diagram and snippet in the same step; re-render changed diagrams and check them visually.
- Run python3 scripts/check_citations.py on each changed findings file with its presented diagram, and python3 scripts/lint_puml.py.
- Record in each audit file which fixes were applied (dated note at the top of its section).
- Then write the handoff and commit.
```

### Any session that did not produce the CoR rows: CoR 3-row follow-up
```
This is account <N>. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/2026-12-07_11-43_after-cor-adapter-audits.md (work on branch refactor).

Task: the CoR audit of 2026-12-07 found two evidence-invalid rows in Rejected Candidates (BigBlueButtonActor :162→:164, MeetingActor :861→:860). As the audit-findings skill requires, audit 3 more Rejected rows of findings/chain-of-responsibility.md not sampled on 2026-12-07 (choose with random.seed('chain-of-responsibility-extra-<date>') over the unsampled row numbers), with fresh Opus subagents given only the row, the skill path and the source; ask them to check that each cited line shows exactly what it claims. Append the results to the 2026-12-07 section of findings/audit-chain-of-responsibility.md and update the CoR line in the Patterns Summary. Report problems only; do not fix rows.
- Save each dispatch prompt with the header (agent-type, model, effort, account, workflow run ID) under this session's prompts/<session>/agents/.
- Then write the handoff and commit.
```

### Any account: diagram viewer (Mon 12-07 item)
```
This is account <N>. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/2026-12-07_11-43_after-cor-adapter-audits.md (work on branch refactor).

Task: the Mon 12-07 checklist item "diagram viewer": build the custom skill build-diagram-viewer with skill-creator, as described in the plan (layers L0 system, L1 architecture, L2 generated module cards, L3 design patterns, L4 evidence; manifest diagrams/viewer.json; renders the existing PlantUML SVGs). Tick the item in the log when done.
- Then write the handoff and commit.
```
