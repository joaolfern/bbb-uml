# Final-week plan (2026-12-05 → class on Thu 2026-12-10)

Agreed with the user on 2026-12-05. The checklist with ticks is kept in [REVERSE_ENGINEERING_LOG.md](../REVERSE_ENGINEERING_LOG.md) (Current Status); this file records the reasoning and tables behind it.

## Starting point (2026-12-05)

| Pattern | Search done | Unverified screened candidates |
|---|---|---|
| Facade | repo-wide (M1–M8, 2026-10-16) | — |
| Observer | targeted | 6 |
| Factory Method | targeted | 6 |
| Strategy | targeted | 5 |
| State | screening + top 5 | 5 |
| Chain of Responsibility | screening + top 5 | 4 |
| Adapter | targeted | 3 |
| Singleton | targeted | 2 |
| Composite | targeted | 0 (only 8 screened) |

Other open items: backlog 0a (2026-10-28 diagram rules on remaining diagrams), State never audited, Factory Method re-audit, SonarGraph pending for Observer, CoR, Facade B2/C2.

## Rules for the week

1. **Presented examples stay fixed.** Change one only if a full search finds a clearly better candidate, and decide by the end of Tue 12-08 (the SonarGraph check would have to be redone).
2. **Same method as Facade** for every search: 7 subsystem milestones M1–M7 (M8 ruled-out list reused), each subagent reads `detect-<pattern>/SKILL.md`, every reported finding verified in the main session, audit the following day in a fresh session.
3. **Opus on every agent, set explicitly** (the web-fetch research agent of 2026-12-05 ran on Haiku when the model was left to default).

## Day by day

| Day | Main work | Side work |
|---|---|---|
| **Sat 12-05** | Plan in the log; prompts restructure (done) | Study architecture-diagram-skill for the viewer (done) |
| **Sun 12-06** | Full searches: **Observer**, **Factory Method** | — |
| **Mon 12-07** | Full searches: **Strategy**, **State**, **CoR** | Audit Observer + Factory Method (account 3); build the viewer skill (parallel session) |
| **Tue 12-08** | Full searches: **Adapter**, **Singleton**, **Composite**. **Presented examples frozen at end of day.** | Audit Strategy, State, CoR (account 3). **User:** pending SonarGraph checks (Observer, CoR, Facade B2/C2) |
| **Wed 12-09** | Audit Adapter, Singleton, Composite (account 3). Backlog 0a, `check_citations.py` + `lint_puml.py` on everything, re-render, record SonarGraph results | Viewer pointed at final diagrams; presentation update |
| **Thu 12-10** | Buffer only, nothing new | — |

Each search ends with: findings rows, Patterns Summary line updated, `check_citations.py`, commit.

## How to run the searches: options considered

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **A. Workflow per pattern** (**chosen**) | Facade method: 7 subsystem agents per pattern, then verification | Proven to give consistent results; runs unattended and in parallel; resumes after a usage limit; each agent focuses on one pattern; results comparable with Facade | ~56 agent runs that re-read the same subsystems; parallel runs can hit an account's limit within an hour; can't be steered mid-run |
| B. Manual dispatch, one pattern at a time | Same agents as A, launched by hand | Stop between candidates; approve each step | Same number of runs; every report fills the main context |
| C. Screen once per subsystem, verify per pattern | Pass 1: ~5 agents screen all 8 patterns per subsystem; pass 2: verify top candidates per pattern | Each subsystem read once; much cheaper | Screening wider but shallower; differs from the Facade method |

Reference measure: the 7 Facade subagents were dispatched at 14:02 on 2026-10-16 and reported between 14:04 and 14:09; the whole search including verification finished the same day.

## Accounts and usage limits

| Account | Work |
|---|---|
| 1 | Observer, Factory Method, Strategy |
| 2 | State, CoR, Adapter |
| 1 or 2 (whichever has quota) | Singleton, Composite |
| 3 | Audits only, fresh sessions (findings may not be audited in the context that produced them) |
| Free refresh | Reserve for Wednesday |

| Limit hit | What happens | What to do |
|---|---|---|
| 5-hour window | Wait for the reset; a Workflow resumes with `resumeFromRunId`, finished agents are not re-run | Resume in the **same session** |
| Weekly limit | Switch account; resume does not cross into another account's session | Switch only **between patterns**, after findings, Patterns Summary and citation check are written and committed |

Workflow size guideline set to *medium* (under 10 agents) on 2026-12-05, which fits 7 agents per pattern.

## Model traceability

| What | Where | Written by |
|---|---|---|
| Model requested, effort, account, workflow run ID | header of each `agents/<NN>_<stamp>_dispatch-*.md` | Claude |
| Model the subagent actually ran on | header of each `agents/<NN>_<stamp>_report-*.md` | hook (`log_prompt.py`) |
| Main-session model and all agent models | `## Models` in the session's `session.md` | hook (`session_meta.py`) |
| Model per milestone | `Model` column of each search's milestone table in the log | Claude |

The account is not detectable: state it at the start of every session ("this is account 2").

## Diagram viewer

**Research (2026-12-05).** konraddzbik/architecture-diagram-skill (MIT): reuse only its shell (single self-contained HTML, CSS tokens, URL-hash deep links, keyboard shortcuts); it has no drill-down and no pan/zoom. Existing tools with layer navigation (c4-interactive-html, drawio skill, C4Drill, Structurizr, LikeC4) all require a C4 model in their own format, not our PlantUML UML, so a custom skill is built with `anthropic-skills:skill-creator`, borrowing the drill badge and breadcrumb ideas.

| Level | Contents | Source |
|---|---|---|
| L0 System | Subsystems and the channels between them | `view-system-pubsub` |
| L1 Architecture | Layers / pub-sub style across modules | `view-module-layers` |
| L2 Module | One card per module listing the patterns found in it (generated; may later become `.puml`) | `diagrams/viewer.json` |
| L3 Design | Pattern class diagrams, presented and rejected | `design-patterns/*` |
| L4 Evidence | Snippet, findings row, SonarGraph outcome | `findings/snippets/*`, `findings/*.md` |

| Decision | Choice | Why |
|---|---|---|
| Navigation | Vertical layer ladder (always visible), breadcrumb, click-through L1 → L2 card → L3 diagram → L4 evidence, pan/zoom | See each diagram's purpose by its level |
| Links between levels | Manifest `diagrams/viewer.json`, not `[[url]]` inside `.puml` | Diagrams stay pure UML; lint and citation checks unchanged |
| How PlantUML is shown | Embed the SVGs already rendered to `diagrams/rendered/` inline; no Mermaid conversion | Mermaid can't reproduce `style.iuml`/`strictuml`/stereotypes; a second source could drift from the audited `.puml`; a converter is far more work |
| Theme | Light only; dark mode only if time allows | User decision, 2026-12-05 |
| Build | Skill `build-diagram-viewer` re-renders, then writes `viewer/index.html`; eval: every diagram reachable from L0 | — |

## Session handoff template

```
This is account <1/2/3>. Final-week plan: see Current Status in REVERSE_ENGINEERING_LOG.md and plans/2026-12-05-final-week.md. Latest handoff: plans/handoffs/<latest>.md.

Task: full repo-wide <Pattern> search, using the Facade method (log section "Milestones — Facade search").
- Use a workflow (if no Workflow tool is available, 7 parallel background Agent calls). Same 7 subsystem milestones M1–M7 with the same SCOPE hints; reuse the M8 ruled-out list.
- Every agent runs on Opus (set model explicitly). Each one reads .claude/skills/detect-<pattern>/SKILL.md and returns rows in its evidence/confidence format.
- Before dispatching: add "Milestones — <Pattern> search (full)" to the log, with a Model column.
- Save each dispatch prompt (header: agent-type, model, effort, account, workflow run ID) under this session's prompts/<session>/agents/.
- Keep the existing rows in findings/<pattern>.md. Re-check the unverified screened candidates too.
- Verify every reported finding yourself (cited declaration + one delegating call) before accepting it.
- Keep <PresentedExample> as the presented example unless a clearly better one appears; flag it to me if one does.
- Finish with: findings/<pattern>.md rows, the Patterns Summary line updated, and
  python3 scripts/check_citations.py findings/<pattern>.md diagrams/design-patterns/<pattern>-*.puml
- Then write the handoff and commit. Do not audit in this session.
```

Every session ends with a handoff in `plans/handoffs/` (rule in `CLAUDE.md`, Session Handoff); its prompts are filled-in copies of this template.

| Pattern | Presented example | Unverified to re-check |
|---|---|---|
| Observer | `ObservableStorage` | 6 |
| Factory Method | `ValidationService` | 6 |
| Strategy | `RecordingService` | 5 |
| State | rejected `AudioManager.bridge` | 5 |
| Chain of Responsibility | `BaseWorker` | 4 |
| Adapter | `OutMessageGatewayImp` | 3 |
| Singleton | `DataStore` | 2 |
| Composite | rejected `Frame` | 0 |
