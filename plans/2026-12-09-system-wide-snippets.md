# Plan — System-wide code snippets (2026-12-09)

## Why

Snippets were produced only for presented examples and presented rejections (legacy rule in `CLAUDE.md`, Code Snippets). Two consequences:

1. The other findings passed weaker audits: their citations were checked line by line, but nobody extracted the code verbatim and read it as one piece against the claim.
2. The viewer's Code page has no code evidence for them: "No snippet (only presented examples and presented rejections have one)." (`viewer/src/components/CodePage.tsx:247`).

Session handoffs are retired as of 2026-12-09 (user decision; the Session Handoff section was removed from `CLAUDE.md`). The state of this work lives in this file's checklist and in the log's Current Status.

## Scope

**In scope: every finding row, 79 snippets in two tiers** (user decision 2026-12-09: tier 2 included).

- **Tier 1: every diagrammed finding without a snippet: 33.** The viewer keys snippets by diagram id (`findings/snippets/<diagram-id>.md`, `build-diagram-viewer` skill), so these are exactly the Code pages that are empty today.
- **Tier 2: every `probable` and `hypothesis` row: 46.** They have no diagram, so the viewer has no page for them; the snippet serves the audit and is linked from the row.

Tier 1:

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

Tier 2 (central class as written in the row):

| Pattern | Rows | n |
|---|---|---|
| Singleton | 14 probable: `Boot.eventBus`, `RecordingImportHandler`, `RecordingExportHandler`, `Config`, `GlobalCacheLocks`, `redisClient`, `hocuspocus`, `pool`/`postgresqlDB`, `publisher`, `BigBlueButton.logger`, `BigBlueButton.read_props`, `TimerSingleton`, `ModalController`, `liveKitRoom` (agent re-counts from the file) | 14 |
| Facade | 8 probable (`process_webcam_videos`/`process_deskshare_videos`, `HasuraClient`, `FreeswitchApplication`, `Client`, `ApiService`, `PresentationPodsApp`, `ValidationService`, `AudioService`), 3 hypothesis (`PluginsEngineManager`, `SocketClient`, `RecordingImportHandler`) | 11 |
| Strategy | 7 probable: `BaseAudioBridge`, `RedirectValidator`, `ObservableStorage`, `sortVideoStreams`, `screenShareBridge`, `VideoSource`, `edl_apply_start_stop_events` | 7 |
| Adapter | 5 probable (`postgresqlDB`, `websocketApi.collaboration`, `MessageReceiver.MessageListener`, `LiveKitScreenshareBridge`, `KurentoScreenshareBridge`), 1 hypothesis (anonymous `IEslProtocolListener`) | 6 |
| Observer | 3 probable: `MessageDistributor`, `useBreakoutExitObserver`, `Client` | 3 |
| Chain of Responsibility | 1 probable (`ApiService.routes`), 1 hypothesis (tiptap `extensions`) | 2 |
| Factory Method | 2 probable: `AudioManager.loadBridges`, `createStreamForTarget` | 2 |
| State | 1 hypothesis: tldraw tool state chart | 1 |
| Composite | no finding rows | 0 |

Every pattern has an agent; 8 are dispatched. Composite has no finding row in either tier, so its agent is **not dispatched** (its only snippet, the presented rejection `Frame`, exists and is re-checked by the checker).

Tier-2 file names: `findings/snippets/<pattern>-<CentralClass>.md`, the central class in the row's spelling without punctuation (e.g. `strategy-sortVideoStreams.md`, `singleton-Boot-eventBus.md`); if the name is already taken by another row's snippet, append the module (`facade-Client-bbb-fsesl-client.md`). Header first line reads `(finding, <confidence>)`.

**Out of scope (record, do not do silently):**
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
- [ ] `CLAUDE.md` Code Snippets: "Produce a snippet for every finding row (any confidence) and for presented rejected candidates, in `findings/snippets/<diagram-id>.md` when the row has a diagram, else `findings/snippets/<pattern>-<CentralClass>.md`." Keep the extraction rules.
- [ ] `.claude/skills/find-pattern-example/SKILL.md` and `build-diagram-viewer/SKILL.md`: align any "presented only" wording.
- [ ] `viewer/src/components/CodePage.tsx:247`: message becomes "No snippet yet." (should never show once step 5 is done).
- [ ] Log, Current Status: add "Milestones — System-wide snippets" with this checklist's steps 1–7 and a `Model` column, linking this plan.

### 1. Verbatim checker (main session)
- [ ] `scripts/check_snippets.py [files...]` (default: all of `findings/snippets/`): refuses a `bbb-source/` not at the pinned commit; parses `### N. path:a-b` headings; for each fenced block, every line must equal the source line at its position in `a-b`, except gap markers `... (lines X-Y omitted)` (any comment syntax), which must name lines inside `a-b` and match the skipped count; reports a part over 10 lines and a file over 30 code lines as warnings. Only reports, like `lint_puml.py`.
- [ ] Run it on the 10 existing snippets; fix or record what it finds.

### 2. Dispatch (main session)
- [ ] Ask the user which account this is (dispatch header).
- [ ] Launch the 8 agents (all but Composite) in parallel, background, `general-purpose`, model `opus`, prompt below; each gets its tier-1 and tier-2 items. Singleton (28 items) and Facade (18) are the largest: if one stops before finishing, continue the same agent with SendMessage instead of starting a new one.
- [ ] Save each prompt as `prompts/<session>/agents/<NN>_<stamp>_dispatch-snippets-<pattern>-<agentId>.md` with the header block (agent-type, model, effort, account).

### 3. Verify (main session)
- [ ] `python3 scripts/check_snippets.py` on the 79 new files: 0 errors.
- [ ] For each tier-1 file: every participant of the `.puml` has a part or is named in a part's description; headings cite only ranges from the row or the `.puml`; length within limits.
- [ ] For each tier-2 file: every participant named in the row's Participants cell has a part or is named in a part's description; headings cite only ranges from the row's Evidence cell or lines inside the same declaration.
- [ ] Tier-2 rows read as a whole may move: a snippet that shows the missing piece (e.g. a citable client) can justify `probable` → `confirmed`, which then also needs a diagram (`CLAUDE.md`); one that shows the claim fails moves the row to Rejected Candidates. Any such change is proposed to the user first, with the evidence.
- [ ] Triage every discrepancy an agent reported (stale line, participant not found in code, doubt about the verdict): re-check in the source; fix the row and its diagram in the same step (`CLAUDE.md`), or record why not in the findings file. Never change a confidence without evidence.

### 4. Wire up (main session)
- [ ] Each findings row's Diagram cell gets `· snippet: [<id>.md](snippets/<id>.md)` (format of the Facade presented row); tier-2 rows get `— · snippet: [...]`.
- [ ] `diagrams/viewer.json`: `snippet` field on the 33 tier-1 entries (tier 2 has no viewer page); refresh the excerpt cache for the new ranges and rebuild via the `build-diagram-viewer` skill; `npm run check` passes.
- [ ] `python3 scripts/check_citations.py findings/<pattern>.md diagrams/design-patterns/<pattern>-*.puml` for the 8 patterns: 0 problems.

### 5. Commit
- [ ] `docs[snippets]: snippets for every finding row` and `build[viewer]: viewer bundle` (single-line messages, no attribution).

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

Tier 1 items (diagram id → central class; the row has a diagram):
<list of diagram ids>

Tier 2 items (output file → central class as in the row; probable/hypothesis, no diagram):
<list of file names and central classes>

For each item:
1. Read its row and, for tier 1, diagrams/design-patterns/<id>.puml (participants and evidence comments). For tier 2 the participants are those in the row's Participants cell.
2. Write the snippet file: one "### N. `path:a-b`" part per participant, in request-flow order, each with one line on its role. Extract every code line with `sed -n 'a,bp' bbb-source/<path>`; never retype or simplify; mark cuts with "... (lines X-Y omitted)" in the language's comment syntax. 3–10 lines per part, about 25–30 code lines per file.
3. Cite only ranges the row or the .puml already cites, or lines inside the same declaration. Header first line: "(finding)" for tier 1, "(finding, <confidence>)" for tier 2.

Write only the snippet files listed above. Do not edit findings/, diagrams/, viewer/ or anything else.

Report, per item: file written; parts (heading + participant); total code lines; and DISCREPANCIES — any cited line that does not hold what the row says, any drawn participant you could not find in the code, any reason the code read as a whole weakens the row's claim or confidence, and for tier 2 any code that would strengthen it (e.g. a citable client) (with path:line). Say "none" if none. Do not fix discrepancies yourself.
```

## Prompt to start the work

```
This is account <n>. Execute plans/2026-12-09-system-wide-snippets.md, steps 0–5 (tiers 1 and 2, 8 agents on Opus; Composite not dispatched). No handoff (retired). Do not audit in this session; step 6 runs in a fresh session.
```

## Prompt for the audit (fresh session, step 6)

```
This is account <n>. Run step 6 of plans/2026-12-09-system-wide-snippets.md: one fresh Opus agent per pattern with new snippets (Singleton, Facade, Strategy, Adapter, Observer, CoR, Factory Method, State), record results in findings/audit-<pattern>.md, apply fixes, then step 7 and commit.
```
