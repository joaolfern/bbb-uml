# Handoff — 2026-12-09 21:39, a diagram for every confirmed finding

Written by: main session on claude-opus-5-5 (account not stated). Branch `refactor`. Previous handoff: [2026-12-09_00-26_viewer-code-browser.md](2026-12-09_00-26_viewer-code-browser.md).

## Where things stand
- **User decision (2026-12-09):** every `confirmed` finding gets a diagram, and the viewer must show them. The rule that only the presented example gets a diagram was made for an earlier delivery and no longer applies. It came from `find-pattern-example` step 4, and is the reason Facade, the first search, had 9 diagrams while every other pattern had 1. The new rule is in `CLAUDE.md` (Diagram Output Standard) and in `find-pattern-example` step 4. Snippets and SonarGraph checks stay limited to the presented example.
- **26 new diagrams** in `diagrams/design-patterns/`, rendered to `diagrams/rendered/`, linked from their findings rows, listed in the log's Diagram Index and in `diagrams/viewer.json` (role `finding`):
  - Singleton (14): `DatabaseConnection`, `ClientSettings`, `ColorPicker`, `VoiceApp`, `config`, `connection-registry`, `Settings`, `Auth`, `AudioManager`, `ConnectionStatus`, `GrahqlSubscriptionStore`, `MeetingStaticDataStore`, `ApolloContextHolder`, `IntlHolder`.
  - Adapter (6): `FreeswitchConferenceEventListener`, `ESLEventListener`, `VoiceConferenceService`, `LiveKitAudioBridge`, `InMemoryStorage`, `SFUAudioBridge`.
  - Factory Method (2): `AbstractOutboundPipelineFactory`, `createGeoObject`.
  - Chain of Responsibility (3, framework-imposed): `InboundPipelineFactory`, `ApolloLink`, `ExpressApp`.
  - Observer (1): `TimerSingleton`.
- **Findings change:** drawing `FreeswitchConferenceEventListener` turned up 3 more Target clients (`GetUsersStatusCommand`, `ConferenceCheckRecordCommand`, `CheckFreeswitchStatusCommand`). They were added to the adapter row. `ConnectionManager` only forwards the Target, so the diagram omits it.
- **Checks:**
  - `check_citations.py` shows 0 problems for singleton, adapter, factory-method, chain-of-responsibility and observer.
  - `lint_puml.py` reports only the 5 older role-label notes (`BaseWorker` successor, `OutMessageGatewayImp` adaptee).
  - Viewer: `npm run check` passes, `npm test` 18/18, excerpts refreshed, and `make viewer` rebuilt `viewer/dist/index.html` with all 26 IDs present. I did not look at the viewer in a browser.
- **Not audited:** none of the 26 new diagrams. `audit-findings` audits only the presented row's diagram.

## How it ran (lessons)
- Client lists come from a grep (named in each diagram's header comment with its date). When there are more than 8 clients, 8 are drawn and the rest get generated `' omitted:` lines. The bigbluebutton-html5 singletons were generated from a script, citing the import line and the first call line per client.
- `check_citations.py` accepts abbreviations of only 2–6 capitals. One-letter abbreviations (`A`, `V`, `H`) fail; they were renamed to `AB`, `VO`, `H5`.
- Render only the new or changed `.puml` files. `make render` re-renders every diagram and churns the SVGs.
- An object that is an instance of a framework Handler class is drawn with «instanceOf», not realization. Function values of a Handler type are drawn as `<<function>>` classes with realization, as in the Observer diagrams.

## Next session prompts

### Audit the 26 new diagrams (account with quota; Wed 12-09 or Thu 12-10)
```
This is account <N>. Latest handoff: plans/handoffs/2026-12-09_21-39_diagram-every-confirmed-finding.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: audit the 26 diagrams added on 2026-12-09 for confirmed findings (list in the handoff), using the diagram part of the audit-findings skill: one fresh Opus subagent per diagram, given only the findings row, the .puml path, the detect skill path and read access to bbb-source/. Record the results per pattern in findings/audit-<pattern>.md as a new dated section, and update the audit part of each Patterns Summary line. Fix nothing in the diagrams in this session; list the proposed fixes.
- Save each dispatch prompt under this session's prompts/<session>/agents/ with the model header.
Then write the handoff and commit.
```
