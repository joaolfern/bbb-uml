# Plan — System-wide code snippets (2026-12-09)

## Why

Snippets were produced only for presented examples and presented rejections (legacy rule in `CLAUDE.md`, Code Snippets). Two consequences:

1. The other findings passed weaker audits: their citations were checked line by line, but nobody extracted the code verbatim and read it as one piece against the claim.
2. The viewer's Code page has no code evidence for them: "No snippet (only presented examples and presented rejections have one)." (`viewer/src/components/CodePage.tsx:247`).

Session handoffs are retired as of 2026-12-09 (user decision; the Session Handoff section was removed from `CLAUDE.md`). The state of this work lives in this file's checklist and in the log's Current Status.

## Scope

**In scope: every diagrammed finding without a snippet: 33 diagrams.** The viewer keys snippets by diagram id (`findings/snippets/<diagram-id>.md`, `build-diagram-viewer` skill), so these are exactly the Code pages that are empty today.

| Pattern | Agent | Diagrams without a snippet | n |
|---|---|---|---|
| Singleton | S-singleton | ApolloContextHolder, AudioManager, Auth, ClientSettings, ColorPicker, ConnectionStatus, DatabaseConnection, GrahqlSubscriptionStore, IntlHolder, MeetingStaticDataStore, Settings, VoiceApp, config, connection-registry | 14 |
| Facade | S-facade | AudioProcessor, DataStore, DocumentConversionServiceImp, LoggerFactory, RedisStorageService, ResponseBuilder, ScreenshareService | 7 |
| Adapter | S-adapter | ESLEventListener, FreeswitchConferenceEventListener, InMemoryStorage, LiveKitAudioBridge, SFUAudioBridge, VoiceConferenceService | 6 |
| Chain of Responsibility | S-cor | ApolloLink, ExpressApp, InboundPipelineFactory | 3 |
| Factory Method | S-factory-method | AbstractOutboundPipelineFactory, createGeoObject | 2 |
| Observer | S-observer | TimerSingleton | 1 |
| Strategy | S-strategy | none (only the presented `RecordingService`, which has one) | 0 |
| State | S-state | none (only the presented rejection `AudioManager`, which has one) | 0 |
| Composite | S-composite | none (only the presented rejection `Frame`, which has one) | 0 |

Every pattern has an agent slot. Strategy, State and Composite have no work in scope, so their agents are **not dispatched**; they are dispatched only if tier 2 below is approved (Strategy: 7 probable rows; State: 1 hypothesis row; Composite: no finding rows, never).

**Out of scope (record, do not do silently):**
- Tier 2, optional: `probable` and `hypothesis` rows without a diagram (about 37 rows). They have no viewer page, so a snippet would serve only the audit. Do it only on user request.
- Rejected candidates (about 530 rows). Only presented rejections have a snippet; unchanged.
- The 10 existing snippets are not rewritten; they are only re-checked by the verbatim checker (step 2).

## Rules for the snippets

Unchanged from `CLAUDE.md` Code Snippets and the `Snippet:` section of each `detect-<pattern>/SKILL.md`, plus:
- File name = diagram id: `findings/snippets/<diagram-id>.md` (e.g. `singleton-config.md`, `chain-of-responsibility-ApolloLink.md`).
- Header like `findings/snippets/singleton-DataStore.md`, but the first line reads `(finding)` instead of `(presented example)`, and the Finding line names the row without `Presented = yes`.
- One `### N. path:a-b` part per participant drawn in the diagram, in request-flow order; parts may only cite ranges the row or the `.puml` evidence comments already cite, or lines inside the same declaration.
- For language- or framework-imposed findings the snippet shows what imposes it (e.g. the `object` declaration, the framework's registration call) and labels it in the part's description line.

## Steps

### 0. Rules (main session, before dispatch)
- [ ] `CLAUDE.md` Code Snippets: "Produce snippets for every finding that has a diagram, and for presented rejected candidates, in `findings/snippets/<diagram-id>.md`." Keep the extraction rules.
- [ ] `.claude/skills/find-pattern-example/SKILL.md` and `build-diagram-viewer/SKILL.md`: align any "presented only" wording.
- [ ] `viewer/src/components/CodePage.tsx:247`: message becomes "No snippet yet." (should never show once step 5 is done).
- [ ] Log, Current Status: add "Milestones — System-wide snippets" with this checklist's steps 1–7 and a `Model` column, linking this plan.

### 1. Verbatim checker (main session)
- [ ] `scripts/check_snippets.py [files...]` (default: all of `findings/snippets/`): refuses a `bbb-source/` not at the pinned commit; parses `### N. path:a-b` headings; for each fenced block, every line must equal the source line at its position in `a-b`, except gap markers `... (lines X-Y omitted)` (any comment syntax), which must name lines inside `a-b` and match the skipped count; reports a part over 10 lines and a file over 30 code lines as warnings. Only reports, like `lint_puml.py`.
- [ ] Run it on the 10 existing snippets; fix or record what it finds.

### 2. Dispatch (main session)
- [ ] Ask the user which account this is (dispatch header).
- [ ] Launch the 6 in-scope agents in parallel, background, `general-purpose`, model `opus`, prompt below.
- [ ] Save each prompt as `prompts/<session>/agents/<NN>_<stamp>_dispatch-snippets-<pattern>-<agentId>.md` with the header block (agent-type, model, effort, account).

### 3. Verify (main session)
- [ ] `python3 scripts/check_snippets.py` on the 33 new files: 0 errors.
- [ ] For each file: every participant of the `.puml` has a part or is named in a part's description; headings cite only ranges from the row or the `.puml`; length within limits.
- [ ] Triage every discrepancy an agent reported (stale line, participant not found in code, doubt about the verdict): re-check in the source; fix the row and its diagram in the same step (`CLAUDE.md`), or record why not in the findings file. Never change a confidence without evidence.

### 4. Wire up (main session)
- [ ] Each findings row's Diagram cell gets `· snippet: [<id>.md](snippets/<id>.md)` (format of the Facade presented row).
- [ ] `diagrams/viewer.json`: `snippet` field on the 33 entries; refresh the excerpt cache for the new ranges and rebuild via the `build-diagram-viewer` skill; `npm run check` passes.
- [ ] `python3 scripts/check_citations.py findings/<pattern>.md diagrams/design-patterns/<pattern>-*.puml` for the 6 patterns: 0 problems.

### 5. Commit
- [ ] `docs[snippets]: snippets for every diagrammed finding` and `build[viewer]: viewer bundle` (single-line messages, no attribution).

### 6. Independent audit (fresh context, not this session)
- [ ] One fresh Opus agent per pattern (the producing agents and the producing session do not audit). Each reads the snippets, the rows and the diagrams and returns per snippet `holds` / `reason-imprecise` / `evidence-invalid` / `verdict-wrong`, checking: verbatim (run the checker), part ↔ participant, and whether the code read as a whole still supports the row's claim and confidence.
- [ ] Record each result as a section "Snippet audit 2026-12-xx" in `findings/audit-<pattern>.md`, naming the model; apply fixes; commit.

### 7. Close
- [ ] Tick the log milestones, update each touched pattern's Patterns Summary line ("snippets: n/n"), commit.

## Agent prompt (one per pattern; fill `<...>`)

```
You are writing code snippets for already-classified <Pattern> findings in the BigBlueButton reverse-engineering repo (/home/joaolfern/dev/bbb-uml). Source: bbb-source/ (read only, pinned commit 4c3a477fe3e34a7da6854c491be2c8d02e83c083).

Read first:
- CLAUDE.md, section "Code Snippets".
- .claude/skills/detect-<pattern>/SKILL.md, the "Snippet:" list (what each part must show).
- findings/snippets/<presented-snippet>.md — the reference format; copy its header style, write "(finding)" instead of "(presented example)".
- findings/<pattern>.md — the row for each item below.

Items (diagram id → central class):
<list of diagram ids>

For each item:
1. Read its row and diagrams/design-patterns/<id>.puml (participants and evidence comments).
2. Write findings/snippets/<id>.md: one "### N. `path:a-b`" part per drawn participant, in request-flow order, each with one line on its role. Extract every code line with `sed -n 'a,bp' bbb-source/<path>`; never retype or simplify; mark cuts with "... (lines X-Y omitted)" in the language's comment syntax. 3–10 lines per part, about 25–30 code lines per file.
3. Cite only ranges the row or the .puml already cites, or lines inside the same declaration.

Write only the files findings/snippets/<id>.md listed above. Do not edit findings/, diagrams/, viewer/ or anything else.

Report, per item: file written; parts (heading + participant); total code lines; and DISCREPANCIES — any cited line that does not hold what the row says, any drawn participant you could not find in the code, any reason the code read as a whole weakens the row's claim or confidence (with path:line). Say "none" if none. Do not fix discrepancies yourself.
```

## Prompt to start the work

```
This is account <n>. Execute plans/2026-12-09-system-wide-snippets.md, steps 0–5 (tier 1 only, 6 agents on Opus). No handoff (retired). Do not audit in this session; step 6 runs in a fresh session.
```

## Prompt for the audit (fresh session, step 6)

```
This is account <n>. Run step 6 of plans/2026-12-09-system-wide-snippets.md: one fresh Opus agent per pattern with new snippets (Singleton, Facade, Adapter, CoR, Factory Method, Observer), record results in findings/audit-<pattern>.md, apply fixes, then step 7 and commit.
```
