# Diagram Viewer — Design

Status: draft, 2026-12-08; revised the same day for the user-mandated stack (React + Tailwind + Radix, requirement C-10) and the Q-1 answer; revised again 2026-12-08 for the user decisions on hosting (Cloudflare Pages, §14), visual similarity to the reference viewer (§9) and code location (`viewer/`, Q-4); refined 2026-12-08 for Q-6–Q-9 (public site, committed output with content-commit footer, presentation mode in the MVP, English UI) and content-based SVG freshness (F-11); revised 2026-12-09 for Q-10–Q-13 (one Architecture level with Communication and Code layers tabs, four levels, last level Code, BBB look with page topbar; §4, §7.11, §9); revised again 2026-12-09 for the in-app code viewer and language chips (§7.12, §7.13, §8.6); revised again 2026-12-09 for Q-16/Q-17 (three levels Architecture → Design → Code, module groups in the Design index, level icons), then for Q-19 (Code level as code browser with walkthrough steps; §7.10, §7.12). Implements [requirements.md](requirements.md) (IDs `R-n`, `C-n`, `N-n` refer to it).

## 1. Overview

A React single-page app, styled with Tailwind and built from Radix primitives, shows one view at a time on a three-level ladder (Architecture → Design → Code) and moves between levels through hotspots, cards, the breadcrumb and the URL hash. Its content comes from one generated data file: a TypeScript script reads the manifest, the rendered SVGs, the `.puml` sources and the findings files, validates them, and writes `viewer/src/generated/data.json`. Vite bundles the app and the data into one self-contained `viewer/dist/index.html`.

```
diagrams/**/*.puml ──(PlantUML, existing make render)──► diagrams/rendered/*.svg ─┐
diagrams/viewer.json  (levels, modules, diagrams, hotspots) ──────────────────────┤
findings/<pattern>.md (Findings / Rejected tables, Presented Example) ────────────┼─► viewer/scripts/build-data.ts ─► viewer/src/generated/data.json
findings/snippets/*.md ───────────────────────────────────────────────────────────┤        │                                  │
diagrams/**/*.puml    (evidence comments, labels, abbreviations) ─────────────────┘        └─► errors, warnings,              ▼
                                                                                               reachability eval     vite build (React + Tailwind + Radix,
                                                                                                                     vite-plugin-singlefile)
                                                                                                                                  │
                                                                                                                                  ▼
                                                                                                                     viewer/dist/index.html
```

Why this shape:
- **Generated data, hand-written app.** Diagrams change until Wednesday; one command rebuilds the data and the bundle (R-14). The app code changes only when the viewer's behaviour does.
- **Deterministic script, skill on top.** The original plan named a skill `build-diagram-viewer` that "writes `viewer/index.html`". A model regenerating the page on every diagram change is slow, costly and not reproducible (R-14.3). So the page comes from the build; the skill only maintains the manifest and runs the build (R-15).
- **One toolchain for the viewer.** Data generator and app are both TypeScript and share the types of the manifest and of the generated data (N-3), so a schema change breaks the build instead of the page. The repository's Python scripts and hooks are untouched.
- **SVG inline, never converted** (C-2, decision of 2026-12-05). The SVG is vector, text stays selectable, and PlantUML already writes the metadata the viewer needs (§7.4).
- **Single file output, plus the prompt history.** `vite-plugin-singlefile` inlines JS, CSS and the JSON into `index.html`. Since 2026-12-10 (C-3 amended) the prompt history is served next to it as `prompts/index.json` and `prompts/<session>.json`, generated from `prompts/**/*.md` into the git-ignored `viewer/public/prompts/` and fetched only on the Prompts pages (about 3 MB of text, too large to inline).

## 2. Repository layout

| Path | Kind | Purpose |
|---|---|---|
| `diagrams/viewer.json` | new, hand-maintained | Manifest (§5) |
| `viewer/package.json`, `viewer/package-lock.json` | new, committed | Dependencies (§7.1); lockfile for `npm ci` (C-4) |
| `viewer/vite.config.ts`, `viewer/tsconfig.json` | new | Build config (§8.5) |
| `viewer/index.html` | new | Vite entry (not the deliverable) |
| `viewer/scripts/build-data.ts` | new | Data generator + validator + eval (§8) |
| `viewer/src/types.ts` | new | Shared types: `Manifest`, `ViewerData`, `Route`, … |
| `viewer/src/generated/data.json` | generated, git-ignored | Output of `build-data.ts`, imported by the app |
| `viewer/src/**` | new | App: components, hooks, styles (§7) |
| `viewer/dist/index.html` | generated, **committed** | The deliverable; opens from disk |
| `.claude/skills/build-diagram-viewer/SKILL.md` | new (skill-creator) | R-15 |
| `Makefile` | changed | `viewer` target (§8.5) |
| `.gitignore` | changed | `viewer/node_modules/`, `viewer/src/generated/` |
| `.gitattributes` | new or changed | `viewer/dist/index.html binary` — no text diffs or merges of the ~1–2 MB one-line bundle |
| Cloudflare Pages project | external, configured by the user | Serves `viewer/dist/` (§14) |

`viewer/dist/index.html` is committed so the viewer opens without Node (e.g. on the presentation laptop) and Cloudflare serves it without a build (Q-7, user decision 2026-12-08). Because it is marked binary, a merge conflict on it is never resolved by hand: take either side, run `make viewer`, commit the result. Two machines building the same inputs produce the same bytes (§8.2), so most such conflicts disappear on rebuild.

## 3. Existing inputs and verified facts

Facts checked on 2026-12-08 against the files in this repository and the npm registry; the design depends on them.

| # | Fact | Checked in | Consequence |
|---|---|---|---|
| F-1 | PlantUML 1.2026.9 writes `data-qualified-name="<alias>"` on entities, clusters and nested elements (`REDIS.C_TOAPPS`, `Clients.OutMsgRouter`) | `diagrams/rendered/view-system-pubsub.svg`, `adapter-OutMessageGatewayImp.svg` | Hotspots are bound by alias (§7.4) |
| F-2 | `data-source-line` on an element is the **0-based** `.puml` line of its declaration (`OutMsgRouter`: `data-source-line="17"`, declared on line 18; its `' evidence:` on line 17) | `adapter-OutMessageGatewayImp.puml:17-18` vs. its SVG | Click → evidence comments (R-7.3, §7.6) |
| F-3 | **Empty packages are not emitted as `<g>` groups**: in `view-module-layers.svg` the 13 packages (`CTRL`, `CWJAVA`, …) have no `data-qualified-name`; only frames `L1`–`L5` and the links (`<!--link CTRL to SVC-->`, `data-entity-1="ent0002"`) carry ids | `diagrams/rendered/view-module-layers.svg` | Fallback resolution by label text (§7.4) |
| F-4 | Links carry `data-entity-1/2`, `data-link-type` and a comment `<!--link A to B-->` | same | Could highlight edges between highlighted elements (not needed for R) |
| F-14 | `bbb-source/` is at the pinned commit `4c3a477fe3e34a7da6854c491be2c8d02e83c083`; `MeetingService.java:858-886` holds the `setPublishRecording` citation `:870` verbatim. `simple-icons` 16.40 (CC0-1.0) has `openjdk`, `scala`, `apachegroovy`, `typescript`, `javascript`, `ruby`, `go`, `hasura`; analysed file counts per module (e.g. `bigbluebutton-html5` 357 `.ts`, 247 `.tsx`, 201 `.jsx`; `record-and-playback` 91 `.js`, 59 `.rb`) | `git -C bbb-source rev-parse HEAD`, `npm pack simple-icons`, `find` per module, 2026-12-09 | Code viewer excerpts (§7.12, §8.6); language chips (§7.13) |
| F-5 | 19 diagrams: 2 architecture views, 17 pattern diagrams; 10 snippets; rendered SVGs total ~390 KB | `diagrams/`, `findings/snippets/` | Fits inline in one file with the React bundle (R-14.2, N-1) |
| F-6 | Finding tables have the header `\| Pattern \| Central class \| Participants \| Evidence \| Confidence \| Presented \| Diagram \|`; central class is usually followed by its module in parentheses, e.g. `` `ResponseBuilder` (bbb-common-web) `` | `findings/facade.md` `## Findings` | Module assignment of rows (§8.3) |
| F-7 | Node 24.20 and npm 11.19 are installed; current versions: react 19.3, tailwindcss 4.3 (+ `@tailwindcss/vite`), radix-ui 1.8 (unified package), vite 8.4, `@vitejs/plugin-react` 6.3, vite-plugin-singlefile 2.3, react-markdown 10.1, remark-gfm 4.0, typescript 7.0, tsx 4.23, vitest 5.1 | `node --version`, `npm view <pkg> version` | Pinned majors in §7.1 |
| F-9 | The reference viewer (konraddzbik/architecture-diagram-skill, MIT) defines its look in CSS custom properties: dark default, a full `body.light` palette, `--radius` 14 px / `--radius-sm` 8 px, two shadow tiers, Space Grotesk + JetBrains Mono, a 48 px background grid, flow tabs with a `.num` badge, an 18 px-radius canvas card, a sticky 400 px side panel with dashed dividers, mono chips and `kbd` hints | `assets/template.html` lines 95–330, 535–700, 729–781 and `assets/css-tokens.css`, fetched 2026-12-08 | Similarity spec in §9 (R-19) |
| F-10 | `@fontsource/space-grotesk` 5.3 and `@fontsource/jetbrains-mono` 5.3 (OFL-1.1) and `wrangler` 4.172 exist on npm | `npm view`, 2026-12-08 | Bundled fonts (§9.2); optional direct-upload deploy (§14.3) |
| F-11 | Every rendered SVG carries `<?plantuml-src …?>`: the diagram text between `@startuml` and `@enduml` (with `!include` lines unexpanded), deflate-compressed and encoded in PlantUML's 64-character alphabet. Decoding the one in `strategy-RecordingService.svg` gives the `.puml` body | `diagrams/rendered/strategy-RecordingService.svg` decoded with Python `zlib` (raw deflate), 2026-12-08 | Freshness check by content, independent of mtimes and git history (§8.1) |
| F-12 | The GitHub repository `joaolfern/bbb-uml` is **private** (`gh repo view`, 2026-12-08); `bbb-source/` is a public upstream | `gh repo view --json visibility` | Publishing the viewer makes its content public; accepted (Q-6, §14.2) |
| F-13 | Every arrow of `view-system-pubsub` is a `<g class="link" data-entity-1 data-entity-2 data-source-line …>` (42 links) whose `.puml` line carries the label: 15 `publishes`, 8 `subscribes`, and 16 other labels (`SQL writes`, `GraphQL WebSocket`, `HTTP auth hook`, `RPUSH`, `ESL TCP`, …); entities carry `data-qualified-name` (F-1) | `diagrams/rendered/view-system-pubsub.svg`, `view-system-pubsub.puml:112-160`, 2026-12-09 | Channel tracing, subsystem panel and kind filter are derived at build time, no hand-written edge list (§7.11) |
| F-8 | `view-module-layers` covers only Core-JVM source roots; patterns also live in html5, record-and-playback, export-annotations | `view-module-layers.puml`, design-pattern evidence headers | Code layers is a tab of the Architecture level, not a level of its own; non-JVM selections show a notice there (§4.3) |

## 4. Navigation model

### 4.1 Path

The app state is a **path**: an ordered list of steps, one per level, always in level order (R-2.5), e.g.

```
[ {architecture, tab:"communication", select:"WEB"}, {design, by:"module", module:"bbb-common-web"}, {design:"strategy-RecordingService"}, {code:"strategy-RecordingService"} ]
```

- The breadcrumb renders the path (R-4.1); the ladder highlights the last step's level and marks the others (R-2.2). No level is ever skipped, so there is no skipped-rung state.
- The Architecture step keeps its tab and selection (subsystem, channel or kind filter), so going back up restores the picture the presenter left.
- Going up (Backspace, breadcrumb) truncates the path (R-4.2). Backspace from the Design index (filtered or not) goes straight to Architecture, since index and module filter are one step of the Design level; the Architecture crumb restores the tab and selection last used (QA 2026-12-09, F1/F11).
- The Design level can hold two steps: the index (with its grouping and module filter) and a diagram. The breadcrumb shows them as `Design › bbb-common-web › Strategy: RecordingService`.
- A ladder click on Design without context opens the index unfiltered, by module.
- Every diagram has one **primary module** in the manifest; a deep link or search result builds the canonical path Architecture (Communication, primary module's subsystem selected) → Design index filtered to the primary module → Design diagram → Code (R-10.2).

### 4.2 Subsystems on the Communication tab

Aliases are the ones in `view-system-pubsub.puml` (F-1). Selecting a subsystem highlights it and its arrows (R-20.2); its panel links to its code modules; `focus` is the set of Code layers source roots highlighted when the user switches tab (R-21.2). External software is selectable (its arrows are shown) but has no modules.

| Alias | Label | Code modules (panel links) | `focus` on Code layers |
|---|---|---|---|
| `WEB` | bbb-web | `bigbluebutton-web`, `bbb-common-web`, `bbb-common-message` | `CTRL SVC GRV INIT CWJAVA CWSCALA CMSCALA CMJAVA` |
| `APPS` | akka-apps | `akka-bbb-apps`, `bbb-common-message` | `AASCALA CMSCALA CMJAVA` |
| `FSESL` | akka-fsesl | `akka-bbb-fsesl`, `bbb-fsesl-client`, `bbb-common-message` | `AFSCALA AFJAVA FCJAVA CMSCALA CMJAVA` |
| `HTML5` | html5 client | `bigbluebutton-html5` | — |
| `RAPC` | record-and-playback | `record-and-playback` | — |
| `EAC` | export-annotations | `bbb-export-annotations` | — |
| `MWC` | graphql-middleware | `bbb-graphql-middleware` | — |
| `GAC` | graphql-actions | `bbb-graphql-actions` | — |
| `HASURA` | Hasura (graphql-server) | `bbb-graphql-server` | — |
| `LD` | learning-dashboard | `bbb-learning-dashboard` | — |
| `SNC` | shared-notes-server | `bbb-shared-notes-server` | — |
| `REDIS`, `PG`, `FS`, `PADS` | external | — | — |

Channels are the 16 elements nested in `REDIS` (`REDIS.C_TOAPPS`, `REDIS.K_INFO`, `REDIS.L_JOBS`, …); each is selectable (R-20.1).

### 4.3 Source roots on the Code layers tab

| Aliases | Design index filtered to module |
|---|---|
| `CTRL`, `SVC`, `GRV`, `INIT` | `bigbluebutton-web` |
| `CWJAVA`, `CWSCALA` | `bbb-common-web` |
| `CMSCALA`, `CMJAVA` | `bbb-common-message` |
| `AASCALA` | `akka-bbb-apps` |
| `AFSCALA`, `AFJAVA` | `akka-bbb-fsesl` |
| `FCJAVA` | `bbb-fsesl-client` |
| `IMEX` | `bbb-recording-imex` |

`focus` adds a navy highlight overlay to those source roots and dims nothing else (C-2: overlays only). A selection without `focus` shows the notice "Code layers cover Core-JVM only" above the diagram (R-21.2). `bbb-recording-imex` has no subsystem on the Communication tab; it is reached through `IMEX` and the module index.

### 4.4 Design diagrams and their modules (draft)

Module = directory of the central class (from each diagram's evidence header and the findings rows). `role`: `presented` = the pattern's presented example; `rejected` = a rejected candidate; `finding` = any other diagrammed finding.

| Diagram id | Pattern | Module | Role | Snippet |
|---|---|---|---|---|
| `adapter-OutMessageGatewayImp` | adapter | akka-bbb-apps | presented | yes |
| `chain-of-responsibility-BaseWorker` | chain-of-responsibility | record-and-playback | presented | yes |
| `composite-rejected-Frame` | composite | bbb-export-annotations | rejected | yes |
| `facade-AudioProcessor` | facade | record-and-playback | finding | — |
| `facade-BbbWebApiGWApp` | facade | bbb-common-web | presented | yes |
| `facade-DataStore` | facade | bbb-common-web | finding | — |
| `facade-DocumentConversionServiceImp` | facade | bbb-common-web | finding | — |
| `facade-LoggerFactory` | facade | bigbluebutton-html5 | finding | — |
| `facade-RedisStorageService` | facade | bbb-common-message | finding | — |
| `facade-ResponseBuilder` | facade | bbb-common-web | finding | — |
| `facade-ScreenshareService` | facade | bigbluebutton-html5 | finding | — |
| `facade-rejected-RunningMeeting` | facade | akka-bbb-apps | rejected | yes |
| `factory-method-ValidationService` | factory-method | bbb-common-web | presented | yes |
| `observer-ObservableStorage` | observer | bigbluebutton-html5 | presented | yes |
| `singleton-DataStore` | singleton | bbb-common-web | presented | yes |
| `state-rejected-AudioManager` | state | bigbluebutton-html5 | rejected | yes |
| `strategy-RecordingService` | strategy | bbb-common-web | presented | yes |

Modules with findings rows but no diagram (e.g. `bbb-graphql-middleware`: `HasuraClient`; `akka-bbb-fsesl`: `FreeswitchApplication`) still get a card, populated from the tables (R-6.4).

## 5. Manifest `diagrams/viewer.json`

### 5.1 Schema (informal; the TypeScript types in `viewer/src/types.ts` are normative)

```jsonc
{
  "version": 1,
  "source": { "repo": "https://github.com/bigbluebutton/bigbluebutton",
              "commit": "4c3a477fe3e34a7da6854c491be2c8d02e83c083" },      // for R-8.5 links
  "levels": [                                                                // exactly these three, in order
    { "id": "architecture", "name": "Architecture", "purpose": "How the subsystems communicate, and how the Core-JVM code is layered" },
    { "id": "design",       "name": "Design",       "purpose": "Design patterns found in the code, by module or by pattern" },
    { "id": "code",         "name": "Code",         "purpose": "The code and the findings behind a diagram" }
  ],
  "modules": [
    { "id": "bbb-common-web", "label": "bbb-common-web", "languages": ["java", "scala"], "coreJvm": true }
  ],
  "diagrams": [
    { "id": "view-system-pubsub", "level": "architecture", "tab": "communication",
      "puml": "diagrams/architecture/view-system-pubsub.puml",
      "title": "System communication", "description": "…",
      "hotspots": [
      "subsystems": [
        { "alias": "WEB",   "modules": ["bigbluebutton-web", "bbb-common-web", "bbb-common-message"],
                            "focus": ["CTRL", "SVC", "…"] },
        { "alias": "HTML5", "modules": ["bigbluebutton-html5"] }
      ],
      "connectionKinds": [
        { "id": "redis-pubsub", "label": "Redis pub/sub",   "arrowLabels": ["publishes", "subscribes"] },
        { "id": "shared-db",    "label": "Shared database", "arrowLabels": ["SQL writes", "SQL reads"] }
      ] },
    { "id": "view-module-layers", "level": "architecture", "tab": "code-layers",
      "puml": "diagrams/architecture/view-module-layers.puml",
      "hotspots": [ { "alias": "CWJAVA", "to": { "level": "design", "module": "bbb-common-web" } } ] },
    { "id": "strategy-RecordingService", "level": "design",
      "puml": "diagrams/design-patterns/strategy-RecordingService.puml",
      "pattern": "strategy", "central": "RecordingService", "module": "bbb-common-web",
      "role": "presented", "findings": "findings/strategy.md",
      "snippet": "findings/snippets/strategy-RecordingService.md",
      "description": "…" }
  ]
}
```

Derived, not stored: the SVG path (`diagrams/rendered/<id>.svg`), the finding row (looked up in `findings` by `central`), confidence, counts per module.
`description` is copied once from the Diagram Index in `REVERSE_ENGINEERING_LOG.md`, shortened to one line.

### 5.2 Why a manifest

Kept from the 2026-12-05 decision: links between levels live outside the `.puml` (C-1), so lint and citation checks are unaffected and the diagrams stay pure UML. Hotspots and subsystem links target a **module id**, not a card, so the Module level can later become `.puml` diagrams without touching Architecture (R-6.6).

### 5.3 Validation (build fails on any)

1. Every `diagrams/**/*.puml` except `style.iuml` appears exactly once; every `puml` path exists (R-1.3).
2. Level ids are exactly `architecture`, `design`, `code`; there is exactly one `communication` and one `code-layers` diagram on `architecture`; pattern diagrams are `design`.
3. Every `module`, subsystem `modules` entry and hotspot `to.module` is a declared module; every subsystem alias exists in the Communication SVG; every `focus` alias exists in the Code layers SVG. Every arrow label of the Communication diagram belongs to exactly one `connectionKinds` entry (R-20.3).
4. Every hotspot alias resolves in its SVG (§7.4) to exactly one element (R-3.6).
5. Every Design diagram's `central` matches exactly one row in its findings file (Findings or Rejected table) — warning, not error, if zero (R-8.2 then shows "row not found").
6. `role: presented` appears at most once per pattern, and matches the row with `Presented = yes` (CLAUDE.md: at most one `yes`); rejected rows are allowed one presented rejection.
7. `snippet`, if given, exists.
8. **Reachability eval** (R-13.3): BFS from the Architecture level over subsystem `modules`, Code layers hotspots, module → its Design diagrams, Design → Code; every diagram and every module must be reached. Output lists unreached items.

## 6. URL hash

One canonical form per view, built from the path (R-9):

| View | Hash |
|---|---|
| Architecture, Communication tab (optional selection) | `#/architecture` · `#/architecture?select=WEB` · `#/architecture?select=REDIS.C_TOAPPS` · `#/architecture?kind=shared-db` |
| Architecture, Code layers tab | `#/architecture/code-layers` · `#/architecture/code-layers?select=WEB` (focus from the subsystem) |
| Design index | `#/design` (by module) · `#/design?module=bbb-common-web` · `#/design?by=pattern` |
| Design diagram | `#/design/strategy-RecordingService` |
| Code | `#/code/strategy-RecordingService` (step 1) · `#/code/strategy-RecordingService?step=3` · `#/code/strategy-RecordingService?cite=bbb-common-web/…/MeetingService.java:870` (opens the step containing it, or Other evidence) |

Optional suffix `&z=<scale>,<x>,<y>` restores zoom/pan (S). On load the app rebuilds the canonical path for the view (§4.1), so the breadcrumb is the same whether the view was reached by clicking or by link. Navigation pushes history entries (`location.hash = …`); `hashchange` re-renders (R-4.3).

## 7. Front-end

### 7.1 Stack and dependencies

| Package (major) | Role |
|---|---|
| `react`, `react-dom` 19 | UI (C-10) |
| `radix-ui` 1 (unified package; per-primitive `@radix-ui/react-*` are equivalent) | Accessible primitives (C-10), table in §7.3 |
| `tailwindcss` 4 + `@tailwindcss/vite` | Styling; tokens in `@theme` (§9) (C-10) |
| `react-markdown` 10 + `remark-gfm` 4 | Snippets and findings sections, verbatim (R-8.1, C-7); GFM for pipe tables |
| `@fontsource/space-grotesk` 5, `@fontsource/jetbrains-mono` 5 | Reference typefaces, bundled (R-19.2, C-3) |
| `prismjs` 1 (MIT; core + java, scala, groovy, ruby, typescript, tsx, javascript, jsx, go, yaml, markup, json) | Syntax highlighting in the code viewer (R-22.1), ~40 KB |
| dev: `simple-icons` 16 (CC0-1.0) | Language icon paths, read at build time into `data.json` (R-23.2) |
| dev: `vite` 8, `@vitejs/plugin-react` 6, `vite-plugin-singlefile` 2, `typescript` 7, `tsx` 4, `vitest` 5 | Build, data script, tests |

Not used, on purpose: a router library (the hash router is ~40 lines, §7.5), a state library (one `useReducer`), a pan/zoom library (§7.6; the gesture rules of R-5.4 are easier to own), icon packs (`@radix-ui/react-icons` is acceptable if needed, since it is part of Radix), any CSS-in-JS. Adding others needs a design change (C-4).

### 7.2 Layout

Composition follows the reference design canvas (R-19.3, §9): navy topbar, white level band, then a three-column main area (layer ladder, canvas card, side panel), then a hint line.

```
███ [BBB logo] BigBlueButton │ Reverse-engineered UML                    [Find /] [Present F] [Keys ?] ███  topbar, navy #283274
┌──────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [⚇]  Architecture — How the subsystems communicate, and how the Core-JVM code is layered             │  level band: blue badge, h1,
│      Architecture                                                                                     │  purpose, <Breadcrumb>
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
┌───────────────┐ ┌─────────────────────────────────────────────────┐ ┌─────────────────────────────┐
│⚇ Architecture │ │ [Communication] [Code layers]          [−][+][Fit]│ │ CHANNEL                     │  side panel: selection
│⧉ Design     17│ │ (Redis pub/sub)(Shared DB)(GraphQL)(HTTP)(…)      │ │ to-akka-apps-redis-channel  │  (channel, subsystem,
│</> Code     10│ │                                                   │ │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ │  kind) or, on Design,
│               │ │   inline PlantUML SVG on white, selected element   │ │ PUBLISHES · 5               │  evidence comments
└───────────────┘ │   and its arrows highlighted, the rest faded       │ │ SUBSCRIBES · 1              │
                  └─────────────────────────────────────────────────┘ └─────────────────────────────┘
  Navigate: [↑↓] levels · [Backspace] up · [/] find · [F] present · [?] keys          content abc1234 · 2026-12-09
```

- Level icons (Q-17, R-2.3): inline stroke SVGs, 24×24 viewBox, `stroke-width 2`, round caps, `currentColor`:
  - Architecture: three circles joined by lines from a central node (subsystems and their connections);
  - Design: two class boxes with a header line each, joined by an elbow connector (a class diagram);
  - Code: `</>` (two chevrons and a slash).
- `<Topbar>`: full width, navy `#283274`; BBB logo (44 px), "BigBlueButton" (22 px, 700), a thin divider, "Reverse-engineered UML"; Find / Present / Keys buttons with their `kbd` keys on the right (R-19.3).
- `<LevelBand>`: white band with bottom border; the level's icon (36 px, white stroke) in a 72 px blue `#0F70D7` badge, the level name as `h1` in navy with the purpose beside it, the breadcrumb below.
- `<LayerLadder>`: three rungs stacked top to bottom (higher = more abstract): icon badge (34 px tile, 18 px icon), name, count. Current rung = blue border, light blue fill, solid blue badge; rungs on the path = darker blue border (R-2.2). No skipped state (R-2.5).
- Main area: `flex flex-wrap gap-6`, max width 1480 px centred; ladder `13rem`, canvas `flex-[999_1_560px]`, side panel up to 400 px. The side panel is shown on Architecture and Design; on Module and Code the content spans both right columns.
- Presentation mode (R-12, Must since Q-8): `F` requests fullscreen on the app root; the topbar and level band collapse to one 56 px navy row (logo, level, breadcrumb). Radix portals (`Dialog`, `Tooltip`) get the app root as `container` so they stay visible in fullscreen. S-priority extras: the ladder collapses to badges only (`4rem`, `L`) and the side panel becomes an overlay toggled with `E`.
- Second-half handover from the slides: the last slide links to `#/architecture` on the published URL (or the committed file as fallback); the presenter presses `F` there.

### 7.3 Radix primitives used

| Need | Primitive | Where |
|---|---|---|
| Shortcut list (`?`, R-11) | `Dialog` | `<ShortcutsDialog>` |
| Find (`/`, R-10) | `Dialog` + listbox built on `ScrollArea` (focus kept in the input, `aria-activedescendant`) | `<FindDialog>` |
| Hotspot and rung labels | `Tooltip` (with `Tooltip.Provider` at the root) | `<Hotspot>`, `<LayerLadder>` |
| Architecture tabs (R-21.1) | `Tabs` | `<ArchitectureView>` |
| Connection-kind filter chips (R-20.3) | `ToggleGroup` (`type="multiple"`) | `<KindFilter>` |
| Presented Example section, collapsed (R-8.3) | `Collapsible` | `<CodePage>` |
| Design index grouping (R-6.1) | `Tabs` (By module / By pattern) | `<DesignIndex>` |
| Pattern sections in a module group (R-6) | `Accordion` (`type="multiple"`, all open by default) | `<ModuleGroup>` |
| Long panes | `ScrollArea` | `<SidePanel>`, `<CodePage>`, `<DesignIndex>` |
| Zoom buttons, ladder collapse | `Toolbar` with `Toolbar.Button` / `Toolbar.ToggleGroup` | `<ZoomControls>` |
| Hidden labels, live region text | `VisuallyHidden` | `<Announcer>` (R-16.2) |
| Dividers | `Separator` | layout |

The breadcrumb has no Radix primitive; it is a plain `<nav aria-label="Breadcrumb"><ol>` (WAI-ARIA breadcrumb pattern). The ladder is a `<nav>` with `aria-current="step"` on the current rung.

### 7.4 Hotspot resolution

The PlantUML SVG is never touched by React after mount (C-2). `<DiagramCanvas>` stacks two layers inside one transformed container:

1. **Base layer:** a `<div>` whose content is set once from the SVG string (`dangerouslySetInnerHTML`; the string comes from our own build, not from users). It is memoised per diagram id so React never re-renders it.
2. **Overlay layer:** a React-rendered `<svg>` with the same `viewBox` as the PlantUML SVG, absolutely positioned on top, holding hotspot rects, badges and focus highlights.

Geometry, computed in a `useLayoutEffect` after the base layer mounts, per manifest hotspot:
1. `base.querySelector('[data-qualified-name="<alias>"]')` (F-1); nested aliases also match `*.<alias>` if exactly one exists. Area = its `getBBox()`.
2. Otherwise (F-3, empty packages): find the single `<text>` whose content equals the label stored in `data.labels[diagram][alias]`; area = the box of the smallest preceding shape (`path`, `rect`, `polygon`) containing the text's box, else the text box padded by 8 px.
3. Each area becomes `<Hotspot>`: a transparent `<rect>` with `tabIndex={0}`, `role="link"`, `aria-label="<label> — open <target>"`, a ⤵ badge at its top-right corner, a Radix `Tooltip` naming the target, and click / Enter / Space → `navigate(target)`.

`build-data.ts` runs the same matching on the SVG text (step 1 by attribute, step 2 by exact `<text>` content) and fails early (R-3.6); geometry exists only in the browser.

### 7.5 State and routing

- `types.ts` defines `Route` (one per view kind, §6) and `PathStep`.
- `useHashRoute()`: parses `location.hash` into a `Route`, subscribes to `hashchange`, exposes `navigate(route)` which sets `location.hash` (history entries for free, R-4.3). Unknown hash → Architecture (Communication) + toast-style message in `<Announcer>` (R-9.2).
- `canonicalPath(route, data)` builds the breadcrumb path (§4.1) from the route alone, so deep links and clicks produce the same breadcrumb.
- Per-view UI state (zoom, selected element) lives in the view component; zoom can be mirrored to the hash suffix `&z=` (S).
- `data.json` is imported statically (`import data from './generated/data.json'`), typed as `ViewerData`; no fetching, so `file://` works (C-3).

### 7.6 Pan and zoom — `usePanZoom(ref)`

A hook of ~120 lines, no library: holds `{s, x, y}`, applies `transform: translate(x,y) scale(s)` to the container of both layers (base + overlay move together), `transform-origin: 0 0`.
- Wheel: `s *= exp(-deltaY * 0.0015)`, clamped 0.1–8, anchored at the pointer (R-5.2, R-5.5); `ctrlKey` wheel (trackpad pinch) uses the same path. Listener registered with `{passive: false}` via `addEventListener` (React's `onWheel` is passive).
- Pointer drag pans with `setPointerCapture`; a pointer-up with total movement < 4 px is let through as a click (R-5.4).
- Keys `+ - 0 1` and arrows; `0` = fit with 24 px margin; fit on diagram change and on container resize (`ResizeObserver`).
- Updates batched with `requestAnimationFrame`; `transition` only when `prefers-reduced-motion: no-preference` (Tailwind `motion-safe:`, R-16.3).
- Vector stays sharp because the SVG is scaled by transform, not rasterised (R-5.3); `will-change: transform` is set only while a gesture is active, to avoid blurry text.

### 7.7 Component tree

```
<App>                         Tooltip.Provider, keyboard shortcuts, presentation mode
 ├─ <Topbar/>                 BBB logo, title, Find / Present / Keys (R-19.3)
 ├─ <LevelBand/>              step badge, level name + purpose, breadcrumb
 ├─ <LayerLadder/>            R-2
 ├─ <Breadcrumb/>             R-4
 ├─ <ViewHeader/>             level name + purpose (R-1.2), diagram status (R-7.1)
 ├─ <main> one of:
 │   ├─ <ArchitectureView/>   Radix Tabs: Communication | Code layers (R-20, R-21)
 │   │    ├─ <KindFilter/>     ToggleGroup of connection kinds (R-20.3)
 │   │    ├─ <DiagramCanvas/>  + <SelectionOverlay/> (§7.11), <Hotspot/>* on Code layers, <ZoomControls/>
 │   │    └─ <SidePanel/>      channel / subsystem / kind details, module links
 │   ├─ <DesignIndex/>        Tabs By module | By pattern (R-6) → <ModuleGroup/>* + compact cards, or <PatternGroup/>*
 │   ├─ <DesignView/>         <DiagramCanvas/>, <SidePanel/> with evidence comments (R-7.3), "Code" action
 │   └─ <CodePage/>           Code level (R-8) → <FindingRow/>, <Markdown/>, Collapsible "Presented Example"
 ├─ <Footer/>                 content commit + date (R-14.4)
 ├─ <FindDialog/>  <ShortcutsDialog/>  <Announcer/>
```

Global shortcuts (one `keydown` listener in `<App>`, ignored when the event target is an input or a dialog is open, R-11.2): `?` help, `/` find, `F` fullscreen (Fullscreen API on the app root, R-12.1), `L` collapse ladder, `Backspace` / `Alt+↑` up, `+ - 0 1` and arrows forwarded to the active canvas.

### 7.8 Evidence side panel (R-7.3, S)

`build-data.ts` precomputes `data.evidence[diagram][line0] = string[]` from the `.puml`: for every declaration line, the contiguous block of `' evidence:` comment lines directly above it, with header abbreviations (`'   AB = akka-bbb-apps/src/…`, also directory abbreviations used as `CMR/File.scala:12`) expanded to full paths. A click on the base layer is delegated: `event.target.closest('[data-source-line]')` gives `N` (F-2), and `<SidePanel>` (a `ScrollArea`) shows `data.evidence[diagram][N]`. `path:line` tokens become `<Citation>`s that open the code viewer (R-8.5, §7.12). Empty block → "No evidence comment above this element".

### 7.9 Design index, By module (R-6)

```
┌ bbb-common-web ─────────────────────────────── Java/Scala · Core-JVM ┐
│ ▾ Facade         ▸ BbbWebApiGWApp            PRESENTED  confirmed     │
│                  ▸ DataStore                 finding    confirmed     │
│                  ▸ DocumentConversionServiceImp, ResponseBuilder …    │
│                    3 more rows without diagram (2 confirmed, 1 prob.) │
│ ▾ Factory Method ▸ ValidationService         PRESENTED  confirmed     │
│ ▾ Singleton      ▸ DataStore                 PRESENTED  confirmed     │
│ ▾ Strategy       ▸ RecordingService          PRESENTED  confirmed     │
│   rejected: 0                                                         │
└───────────────────────────────────────────────────────────────────────┘
```
(Values illustrative; real ones come from the tables at build time.) Each pattern is an `Accordion` item; `▸` rows are links to their Design diagram; rows without diagram are plain text. Patterns are ordered as in the log's Patterns Summary. Unfiltered, `<DesignIndex>` lays module groups out with `grid grid-cols-[repeat(auto-fill,minmax(22rem,1fr))] gap-4`.

### 7.10 Code page (R-8)

```
┌ Code — Strategy: RecordingService ─────────────────────────────────────┐  ┌───────────────┐
│ Strategy: RecordingService      (Strategy)(presented)(confirmed)        │  │ [diagram, the │ preview, always visible,
└─────────────────────────────────────────────────────────────────────────┘  │  step's class │ click → Design
REQUEST FLOW · 6 STEPS   ┌──────────────────────────────────────────────┐  │  outlined]    │
┌──────────────────────┐ │ Step 3 of 6                                  │  └───────────────┘
│ 1 Point of choice …  │ │ Context                                      │
│ 2 Context            │ │ delegates through the interface and never …  │
│▐3 Context          ▌ │ ├──────────────────────────────────────────────┤
│ 4 Strategy           │ │ (Java) …/api/MeetingService.java:832-834  GitHub ↗ │
│ 5 Concrete strategy… │ │ ⇡ 810–819                                     │
│ 6 Concrete strategy… │ │ 831 │                                         │
│ 7 Other evidence     │ │ 832 ▌ public boolean isRecordingExist(...) {  │  cited lines: #fff8c5 + 3 px blue bar
└──────────────────────┘ │ ⇣ 847–856                                     │
                         │ [‹ 2 Context]      ← →      [4 Strategy ›]    │
                         └──────────────────────────────────────────────┘
▸ Finding row · findings/strategy.md
▸ Presented Example — SonarGraph checklist and outcome · findings/strategy.md
```

- `<CodePage>`: title row with chips (left) and `<DiagramPreview>` (right, 260 px, the Design SVG scaled, the current step's class outlined in blue from its `getBBox()` via the element's alias; `aria-label` "Open the … class diagram"); below, `<StepList>` (260 px) and `<CodeView>` (flex 1); below, two `<Collapsible>` drawers.
- Steps come from `build-data.ts`: each `### N. <citations>` part of the snippet → `{n, title, description, citations[], lang, fallbackCode}`; `title` / `description` split the part's first paragraph at its first colon; `fallbackCode` is the part's fenced block (R-8.8). A step's class (for the preview outline) is the `.puml` entity whose evidence comment cites the step's first path.
- "Other evidence" step: the diagram's evidence-comment citations and the finding row's Evidence citations not covered by a step, as a list; choosing one shows it in `<CodeView>`.
- `<StepList>` cards: 56 px min height, number tile, title (600), file name + lines (mono 11.5 px, ellipsis); current = solid `bbb-blue` card with white text; others white with border.
- Finding row drawer: `<dl>` (Pattern, Central class, Participants, Evidence, Confidence, Presented), its `path:line` tokens are `<Citation>`s (they switch the step). Each drawer names its source file (C-7).

### 7.11 Communication tab: selection and kind filter (R-20)

`build-data.ts` derives a **graph** of the Communication diagram from the `.puml` and the SVG (F-13), stored as `data.comm`:
- `nodes`: every entity alias (`data-qualified-name`), with its kind (`subsystem`, `channel` if nested in `REDIS`, `external`) and label;
- `edges`: one per `<g class="link">`: `from`, `to` (entity aliases resolved through the `.puml` declaration order, cross-checked with `<!--link A to B-->`), `label` (text after `:` on the `.puml` line given by `data-source-line`), `kind` (the `connectionKinds` entry whose `arrowLabels` contains the label; build error if none, R-20.3), and `svgId` (`lnk32`).

In the browser, `<SelectionOverlay>` draws on the overlay layer (§7.4), never on the base SVG (C-2):
1. **Highlight an edge**: read the link group's `<path d>` and arrowhead `<polygon points>` from the base layer and redraw them in the overlay with `stroke="#0F70D7"` and `stroke-width="3"` (same `viewBox`, so they sit exactly on top).
2. **Highlight a node**: a rounded rect from `getBBox()` (§7.4 step 1), 2 px blue outline and 10 % blue fill.
3. **Fade the rest**: one white path over the whole diagram at 60 % opacity with a hole (`fill-rule="evenodd"`) for each highlighted node's box, drawn *below* the highlighted arrow copies, so the selected elements keep full contrast and their arrows are redrawn on top.
4. Selection rules: channel → the channel + all edges touching it + their other ends (R-20.1); subsystem → the same around the subsystem (R-20.2); kind chips → all edges of the active kinds and their ends (R-20.3); a node selection and kind chips are exclusive: switching a chip on clears the node selection, selecting a node clears the chips (QA 2026-12-09, F5: the intersection was usually empty and looked broken). With chips on, the side panel lists their arrows. Esc or a click on empty canvas clears.

`<SidePanel>` lists, for a selection, the edges grouped by `label` with the other end as a button that moves the selection there (so the presenter can walk `bbb-web → to-akka-apps → akka-apps` by clicking), and, for subsystems, the `modules` as links to their cards and a "Show code layers" button that switches tab (R-21.2). The kind chips show their edge count. Everything listed is a diagram arrow or manifest entry (C-7).

### 7.12 Code view (R-22)

`<CodeView>` renders one step's excerpt inside the Code page (no dialog; Q-19). Any `<Citation path line>` elsewhere (Design side panel, subsystem panel) navigates to `#/code/<diagram>?cite=<path:line>`; the Code page resolves it to the step whose citations contain the line, else to "Other evidence".

- Excerpt lookup: `data.code[path]` holds `{ lang, chunks: [{ from, lines: string[] }] }` (from the cache, §8.6); the chunks containing the step's cited ranges are shown, joined by "lines X–Y hidden · expand" gap bars; the first cited line is scrolled to one third from the top.
- ⇡ / ⇣ bars above and below reveal 10 more lines each, up to the chunk edge (±12 lines, R-22.3).
- Highlighting: Prism tokenises each line at render time (no `dangerouslySetInnerHTML` of unknown HTML: Prism's token stream is rendered as React `<span className>`); token colours are GitHub-light values (`keyword #cf222e`, `string #0a3069`, `function #8250df`, `class-name #953800`, `constant #0550ae`, `comment #6e7781`, XML tag `#116329`) set in `@theme`.
- Mono 14.5 px (larger than elsewhere, for the projector), line height 1.6; line numbers not selectable; code area scrolls horizontally, never wraps.
- Keyboard: `←` / `→` previous / next step (ignored while typing, R-11.2).
- Missing excerpt: the snippet part's fenced code (R-8.8), labelled "Snippet excerpt"; with no snippet code either, "Excerpt not cached — GitHub ↗" (R-22.4).

### 7.13 Language chips (R-23)

`<LangChip lang="java">`: inline-flex, 1 px `border` colour, rounded full, white; brand icon (16 px; 14 px in mini cards) + name in JetBrains Mono 600 12 px. Icon paths and brand colours come from `data.icons` (written by `build-data.ts` from `simple-icons`, so the app bundle carries only the 8 paths, ~11 KB). Java uses the OpenJDK mark in `#0f1419`; JavaScript's mark is drawn on a `#0f1419` tile. Mapping from file extension to language: `.java` java, `.scala` scala, `.groovy` groovy, `.ts` `.tsx` ts, `.js` `.jsx` `.mjs` js, `.rb` ruby, `.go` go, `.yaml` `.yml` yaml (text-only), `.xml` xml (text-only).

## 8. Data generator `viewer/scripts/build-data.ts`

Run with `tsx`; Node built-ins only (`node:fs`, `node:path`, `node:child_process`), plus the shared `src/types.ts`.

### 8.1 Steps

1. Verify every `diagrams/**/*.puml` has an up-to-date SVG; fail if one is missing or stale (R-14.5). Staleness is decided by content (F-11): decode the SVG's `<?plantuml-src …?>` (PlantUML alphabet → bytes → raw inflate, `node:zlib` `inflateRawSync`) and compare it with the `.puml` text between `@startuml` and `@enduml` (line endings normalised, surrounding whitespace trimmed). This works on any clone and needs no Java. Limitation: `!include ../style.iuml` is stored unexpanded, so a change to `style.iuml` alone is not detected; `make viewer` runs `make render` first, which covers it locally. Rendering itself stays with the existing `make render` / `scripts/render_diagrams.sh`.
2. Load and validate the manifest (§5.3).
3. For each diagram: read the SVG (strip the XML prolog and `<?plantuml …?>` PI, keep everything else byte-for-byte), parse the `.puml` for labels and the evidence map (§7.8).
4. Parse the findings files (§8.3); read snippets and the "Presented Example" sections as raw Markdown strings (rendered in the browser, §7.10).
5. Compute counts per module × pattern × confidence, and the reachability eval.
6. Write `src/generated/data.json` (`ViewerData`), with the content commit in `build`: `git log -1 --format=%h%x09%cs -- diagrams findings viewer ':!viewer/dist'` (short hash and commit date of the last change to any input), and `dirty: true` if `git status --porcelain` lists changes under those paths. No wall-clock time (R-14.3, R-14.4). Without git (e.g. an exported tarball), `build` is `"unknown"` and a warning is printed.
7. Read `viewer/data/code-excerpts.json` (§8.6) into `data.code`; warn for every citation without an excerpt. Read the 8 icons from `simple-icons` into `data.icons`.
8. Print a summary: diagrams, modules, hotspots, excerpt cache size, warnings; exit 1 on any error. `--check` validates without writing.

### 8.2 Determinism (R-14.3)

Stable key order (manifest order; object keys sorted when serialising), no random ids, `npm ci` from the committed lockfile, Vite build without content hashes in names (single file anyway), no wall-clock timestamp anywhere. The content commit lives only in `data.build` and changes only when an input changes, so the output is byte-identical across rebuilds and machines (R-14.3). Checked by building twice and comparing `sha256sum`.

### 8.3 Findings tables

Locate the `## Findings` and `## Rejected Candidates` sections; parse GitHub pipe tables (split on unescaped `|`, respecting backticks). For each row: central class = first backtick span of the "Central class" cell; module = the parenthesised text right after it when it equals a declared module id, else the first path segment of the first `path:line` in the Evidence cell that equals a module id, else `Unassigned` + warning (Q-3). Rejected rows use the `Candidate` column. A table that cannot be parsed yields a warning and a "could not be parsed" entry on the card (N-5). The parser is a pure function, unit-tested with Vitest on the real findings files (§10).

### 8.4 Markdown

Rendered at runtime by `react-markdown` + `remark-gfm` (§7.10); the generator only ships the raw Markdown text, which keeps the content verbatim (C-7). Relative links to repository files are rewritten by a `components.a` override to plain text with the path (they would not resolve from `file://`); `http(s)` links open in a new tab.

### 8.5 Build wiring

`viewer/package.json` scripts:

| Script | Command |
|---|---|
| `data` | `tsx scripts/build-data.ts` |
| `check` | `tsx scripts/build-data.ts && tsc --noEmit` (writes the git-ignored `data.json` first, so `tsc` works on a fresh clone; QA F9) |
| `dev` | `npm run data && vite` |
| `build` | `npm run data && tsc --noEmit && vite build` |
| `test` | `vitest run` |
| `excerpts` | `tsx scripts/build-excerpts.ts` (needs `bbb-source/` at the pinned commit; §8.6) |

`vite.config.ts`: plugins `react()`, `tailwindcss()`, `viteSingleFile()`; `build.outDir = 'dist'`, `build.assetsInlineLimit` high enough that nothing is emitted separately; `base: './'`.

`Makefile`:
```
viewer: render
	cd viewer && ( [ -d node_modules ] || npm ci ) && npm run build
```

### 8.6 Excerpt cache (`npm run excerpts`, R-22.4–22.6)

`viewer/scripts/build-excerpts.ts`, run by hand or by the build skill when citations change; not part of `npm run build` (C-6):
1. Check `git -C bbb-source rev-parse HEAD` equals the manifest's `source.commit`; else exit 1 (C-5).
2. Collect every citation the viewer shows: evidence comments of all diagrams (abbreviations expanded, §7.8), the Evidence cells of finding and rejected rows that have a diagram, snippet part headings, subsystem panel entries. Parse `path:N`, `path:N-M` and the `:N` continuations that follow a path.
3. Per file, take each cited range ±12 lines, merge overlapping windows, read those lines verbatim (fail if a line is past the end of the file).
4. Write `viewer/data/code-excerpts.json` (`{commit, files: {path: {lang, chunks}}}`, sorted keys) and print its size; fail above 800 KB.

The cache is committed, so the build, Cloudflare and fresh clones never need `bbb-source/`.

## 9. Visual design — BigBlueButton look

Light theme only (C-8). The look follows the BBB project (R-19, user decision 2026-12-09, Q-13) and the reference design canvas "Diagram viewer pages"; the UML diagrams themselves stay black on white and are never restyled (C-2). It replaces the 2026-12-08 similarity to konraddzbik/architecture-diagram-skill (F-9 kept for the record).

### 9.1 Tokens

Declared once in `src/index.css` with Tailwind 4's `@theme`:

```css
@import "tailwindcss";
@theme {
  --color-bbb-navy: #283274;   /* BigBlueButton logo navy: topbar, titles, Code layers focus */
  --color-bbb-blue: #0F70D7;   /* html5 client primary: current rung, level badge, highlights, buttons */
  --color-link: #0B5CB5;       /* links and small blue text, ≥ 4.5:1 on white */
  --color-bg: #f4f6fa;  --color-panel: #ffffff;  --color-panel-2: #f1f3f8;
  --color-border: #dfe3ec;  --color-border-2: #c8d0dd;
  --color-text: #0f1419;  --color-muted: #555f70;  --color-ext: #64748b;
  --color-rejected: #d63a5f;  --color-probable: #6d28d9;
  --radius-lg: 14px; --radius-sm: 8px;
  --shadow-card: 0 1px 2px rgb(15 20 25 / .06), 0 4px 16px rgb(15 20 25 / .05);
  --font-sans: "Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

| Token | Used for |
|---|---|
| `bbb-navy` | topbar background, `h1`, Code layers focus overlay (12 % fill, 60 % outline), `confirmed` chip text |
| `bbb-blue` | level badge, current rung, hotspot and selection highlights, primary buttons, `presented` chip |
| `link` | links, breadcrumb segments, `path:line` citations |
| `rejected` / `probable` | `rejected` chip; `probable` confidence chip (`hypothesis` = `ext`) |

**No gradients** anywhere (R-19.2): flat page background, flat cards, flat rungs, solid text. Shadows stay as the only depth cue.

### 9.2 Typography

- Space Grotesk 400/500/600/700 for text, JetBrains Mono 400/600 for captions, badges, breadcrumb, code, paths and chips.
- Bundled with `@fontsource/*` (latin subset, woff2) and inlined by the single-file build: no request to Google Fonts (C-3). About 150 KB base64 in total.
- Sizes: topbar title 22 px / 700; level `h1` 36 px / 600 navy with the purpose at 22 px muted; mono captions 11 px uppercase, tracking 0.16em; base text 16 px (R-12.2).

### 9.3 Components

| Element | Look |
|---|---|
| `<Topbar>` | navy bar, 14 px vertical padding; logo `img` 44 px (`viewer/src/assets/bbb-logo.svg`, copied from `bbb-source/docs/static/img/logo.svg` once and committed, since the build must not need `bbb-source/`, C-6); white title; translucent white-bordered buttons with `kbd` |
| `<LevelBand>` | white, bottom border; 72 px blue badge with the level icon; navy `h1` |
| `<LayerLadder>` rungs | 48 px tall, 14 px radius, step badge 8 px radius; states of §7.2 |
| Canvas card | 14 px radius, white, `shadow-card`, a toolbar row (caption, tabs, zoom); the diagram sits on `panel-2` with a white inner card |
| `<SidePanel>` | white card, dashed dividers between sections, mono uppercase captions, chips at the bottom |
| Chips | rounded full, mono 11 px uppercase, text + colour, never colour alone |
| `<ModuleGroup>` | white card, `shadow-card`, accordion per pattern; other modules as `panel-2` compact cards |
| Focus ring | `2px solid bbb-blue` on all focusable elements, hotspots and channels (R-16.1) |

### 9.4 Rules

- Radix primitives are unstyled; each gets Tailwind classes, using Radix `data-state` attributes for states (`data-[state=active]:…`, `data-[state=on]:…`).
- Tailwind's preflight must not touch the inlined SVG: the base layer gets `[&_svg]:max-w-none [&_svg]:h-auto`.
- Animations 0.2 s ease, wrapped in `motion-safe:` (R-16.3).

## 10. Testing

| Check | How | Req. |
|---|---|---|
| Manifest validation, reachability eval | `npm run check` (also part of every build) | R-13, R-15.2 |
| Hotspot resolution for every manifest hotspot | build (text matching) + browser smoke test | R-3.6 |
| SVG untouched | build asserts the inlined SVG equals the file minus prolog/PI | C-2 |
| SVG freshness | fresh clone in a temp dir: `npm run check` passes without re-rendering; then edit one `.puml` label: check fails naming that diagram | R-14.5 |
| Reproducible output | `make viewer` twice; `sha256sum viewer/dist/index.html` equal | R-14.3 |
| Types | `tsc --noEmit` in `build` and `check` | N-3 |
| Parsers (findings tables, evidence comments, abbreviations) | Vitest on the real files in `findings/` and `diagrams/` (S) | R-6.3, R-7.3 |
| Single file | after `vite build`, assert `dist/` contains only `index.html` and it has no `src=`/`href=` to relative or remote assets, and no `fonts.googleapis` | R-14.2, C-3 |
| Offline | open `viewer/dist/index.html` with network disabled; console clean (Claude in Chrome: `read_console_messages`) | C-3 |
| Demo paths | the two paths of requirements §8, mouse and keyboard; recorded as a GIF | R-2–R-5 |
| Look | screenshot of each level next to the reference design canvas; compare topbar, level band, ladder, colours, no gradients | R-19 |
| Communication graph | build asserts 42 edges, every label mapped to a kind; `to-akka-apps-redis-channel` has 5 incoming `publishes` and 1 outgoing `subscribes` edge | R-20 |
| Published site | open the `*.pages.dev` URL and a deep link; footer content commit equals the local build's | R-18 |
| Walk-through rehearsal | second-half script (requirements §8 demo paths) in presentation mode, 1280×720 window, on the published URL | R-12 |

## 11. Implementation plan

Order chosen so that a usable viewer exists after step 5 even if the session ends early (C-9). The BBB look (R-19) is built in from step 1, not added at the end, because it shapes every component.

| # | Step | Req. | Est. |
|---|---|---|---|
| 1 | Scaffold `viewer/` (Vite React-TS, Tailwind 4 with the §9.1 tokens, bundled fonts, `radix-ui`, single-file plugin), `types.ts`, `.gitignore`, `make viewer`; an empty page with the topbar and level band opens from `file://` | R-14, R-19, C-3 | 45 min |
| 2 | `diagrams/viewer.json` from §4 tables; `build-data.ts`: freshness, manifest validation, SVG loading, labels, reachability eval, `data.json` | R-13, R-14 | 1 h |
| 3 | App shell: `useHashRoute`, `canonicalPath`, `<Header>`, `<LayerLadder>` (flow-tab style), `<Breadcrumb>`, `<ViewHeader>`, `<DiagramView>` in the canvas card with fit | R-1, R-2, R-4, R-9, R-19.3 | 1.5 h |
| 4 | `usePanZoom`, overlay layer and `<Hotspot>` (both resolution paths), Code layers focus | R-3, R-5, R-21 | 1.5 h |
| 4b | Communication graph in `build-data.ts`, `<SelectionOverlay>`, `<SidePanel>` for channels and subsystems, `<KindFilter>` | R-20 | 1 h |
| 5 | `<DesignIndex>` (By module with filter, By pattern; diagrams only), `<CodePage>` with row + snippet | R-6.1–2, R-7, R-8.1–2 | 1.5 h |
| 5b | Presentation mode core: `F` fullscreen with portal container, legibility at 1280×720 (Must since Q-8) | R-12.1, R-12.2 | 20 min |
| — | **MVP cut: demo paths pass, rehearsed in presentation mode** | §8 checklist | |
| 6 | Publish on Cloudflare Pages (§14): user creates the project; verify URL and deep link | R-18 | 20 min + user |
| 7 | Card counts and rows without diagram; Presented Example collapsible | R-6.3–4, R-8.3 | 45 min |
| 7b | Excerpt cache script, `<CodeView>` with Prism, citations navigate to Code; language chips | R-22, R-23 | 1.5 h |
| 8 | Evidence comments in the Design side panel | R-7.3 | 45 min |
| 9 | Search, presentation-mode extras (`L`, `E`), accessibility pass, similarity check | R-10, R-12.3, R-16, R-19 | 1 h |
| 10 | Skill `build-diagram-viewer` via skill-creator; Vitest parser tests; log Diagram Index entry for the viewer | R-15 | 45 min |

## 12. Risks

| Risk | Mitigation |
|---|---|
| Label-text fallback (§7.4 step 2) fails on a long or wrapped package label | Build pre-check names the alias; fix by matching on the first `<text>` line, or with an explicit `"label"` override for that hotspot in the manifest |
| PlantUML upgrade changes SVG attributes (F-1, F-2) | Resolution errors fail the build loudly; PlantUML version is printed in the build summary |
| Findings tables drift in format during the last searches | Parser warnings degrade one card only (N-5); counts are S-priority |
| Inline SVG ids collide between diagrams (`ent0002` exists in every SVG) | Only one base layer is mounted at a time; overlay ids use a `vw-` prefix |
| Radix portals (Dialog, Tooltip) render outside the fullscreen element and disappear in presentation mode | Request fullscreen on `document.documentElement`, or pass the app root as `container` to each `Portal` |
| `npm ci` needs network on a fresh machine | `viewer/dist/index.html` is committed; neither the presentation nor Cloudflare depends on building |
| Fresh clones reset mtimes, so an mtime-only freshness check fails spuriously | Content comparison with the embedded source (F-11, §8.1 step 1); tested on a fresh clone (§10) |
| A future PlantUML version stops embedding `plantuml-src` | The check fails loudly ("no embedded source in <svg>"); fallback: re-render and accept, as `make viewer` does |
| Two machines/accounts commit different builds of `viewer/dist/index.html` | Marked binary (no line merges); on conflict take either side and rebuild (§2); reproducible output makes the rebuild match |
| The committed bundle lags behind the inputs (someone edits findings and forgets `make viewer`) | Footer shows the content commit; the build skill (R-15) and the Wed 12-09 "viewer pointed at final diagrams" milestone end with `make viewer` and a commit |
| The edge highlight drifts from the SVG arrow (stroke copied into the overlay) | Overlay uses the same `viewBox` and the path data verbatim; checked on `to-akka-apps` in the browser smoke test |
| Channel boxes in `REDIS` are small at fit zoom on a projector | Selecting a channel zooms to the selection's bounding box (S); the side panel names it in large type |
| Bundle size (React + Radix + markdown ≈ 250–350 KB, fonts ≈ 150 KB, SVG ≈ 390 KB, Prism ≈ 40 KB, excerpts ≤ 800 KB) | Under 3 MB (R-14.2); latin subsets only; only the Radix primitives of §7.3 and the Prism languages of §7.1 imported; excerpt budget enforced (R-22.6) |
| Excerpt cache drifts from findings (a new citation, cache not refreshed) | Build warns per missing citation; the dialog still opens with the GitHub link (R-22.4); the build skill runs `npm run excerpts` when `bbb-source/` is present |
| Cloudflare project not created in time (needs the user's account) | Step 6 is right after the MVP; fallback: open `viewer/dist/index.html` from disk at the class |
| The site is public while the repository is private (F-12) | Accepted by the user (Q-6, R-18.7). The site contains only what the viewer shows; nothing from `prompts/`, `plans/`, screenshots or `bbb-source/` (R-18.6) |
| Time: the class is on Thu 2026-12-10, and the stack adds scaffolding | MVP cut after step 5; S/C items are dropped first |

## 13. Decisions

| Decision | Chosen | Rejected alternatives |
|---|---|---|
| Front-end stack | React 19 + Tailwind 4 + Radix primitives (user decision 2026-12-08, C-10) | Vanilla JS + hand-written CSS (first draft of this design) |
| Look | BBB palette (navy `#283274`, blue `#0F70D7`), no gradients, navy topbar with logo (user decision 2026-12-09, Q-13, R-19) | Reference viewer's light palette with gradient accent and eyebrow pill (2026-12-08); own neutral palette (first draft) |
| Level model | (superseded by "Level model (2)") Four levels; System and Architecture merged into one Architecture level with Communication and Code layers tabs (user decision 2026-12-09, Q-10) | Five levels L0–L4 (skips L1 on most paths; numbering clashed with the diagram's frames L1–L5) |
| Last level name | Code (user decision 2026-12-09, Q-11) | Evidence |
| Code citations | On the Code level: code browser with walkthrough steps, bundled committed excerpt cache, Prism highlighting (user decisions 2026-12-09, R-8, R-22, Q-19); a citation on Design navigates there | Code dialog over the Design level (first version of R-22: mixes levels); walkthrough with a right-hand finding panel (alternative B); stacked code cards (alternative C, long page); New GitHub tab (leaves the page during the talk); fetching from GitHub at runtime (breaks offline, C-3); whole files in the bundle (too large); build-time Shiki HTML (3–5× larger than plain text) |
| Language display | `simple-icons` brand marks + mono name in a chip (R-23) | Text only; an icon font (Devicon: larger, not CC0) |
| Communication interaction | Derived graph + overlay redraw of arrows; channel / subsystem selection and kind filter (R-20) | Scenario tour of one message flow (needs new evidence per step, C-7; later) |
| Fonts | Space Grotesk + JetBrains Mono bundled via `@fontsource` | Google Fonts link (network, C-3); system fonts only (less similar) |
| Hosting | Cloudflare Pages serving the committed `viewer/dist/`, public (user decisions 2026-12-08, §14, Q-6, Q-7) | GitHub Pages; Cloudflare Access in front of the site; building on Cloudflare (would need only Node since the SVGs are committed and freshness is content-based, but the user chose the committed bundle so it also opens without Node) |
| Build info in the footer | Content commit (last commit changing an input) + dirty flag, no timestamp | HEAD commit (impossible: the bundle is committed after it is built); build time (breaks byte-identical rebuilds and makes every rebuild a new binary blob) |
| SVG freshness | Decode the embedded `plantuml-src` and compare with the `.puml` (F-11) | mtimes (reset by clones); last-commit times (needs full history; Cloudflare and shallow clones lack it) |
| UI language | English (Q-9, C-11) | Portuguese |
| Code location | `viewer/` (user decision 2026-12-08, Q-4) | Inside `features/diagram-viewer/` |
| Viewer toolchain | Node/TypeScript under `viewer/`, types shared between generator and app | Python generator feeding a React app (two languages for one schema) |
| Bundle format | One file via `vite-plugin-singlefile` | Multi-file `dist/` (breaks `file://` module loading, C-3) |
| Markdown | `react-markdown` + `remark-gfm` at runtime | Own Markdown-subset renderer (more code, HTML-string injection) |
| Routing / state | Own hash hook + `useReducer` | react-router, Zustand/Redux (not needed for six view kinds) |
| Pan / zoom | Own `usePanZoom` hook | `react-zoom-pan-pinch` (extra dependency; click-vs-drag rule R-5.4 still custom) |
| Diagram format in the page | Inline PlantUML SVG, untouched, with a React overlay layer | Mermaid conversion (loses notation, second source); `<img>`/`<object>` (no hotspots, no text search); parsing SVG into React elements (risks altering it, C-2) |
| Level links | Manifest `diagrams/viewer.json` | `[[url]]` in `.puml` (breaks C-1) |
| Level model (2) | Three levels Architecture → Design → Code; modules are the Design index's default grouping (user decision 2026-12-09, Q-16) | A Module level between Architecture and Design (a grouping, not a level of abstraction) |
| Level markers | Icons (connected nodes, class boxes, `</>`) (Q-17) | Step numbers 1–4 |
| Module groups | Generated from manifest + findings | Module `.puml` per subsystem (possible later, R-6.6) |
| Generation | Deterministic build; skill maintains manifest and runs it (user decision 2026-12-08, Q-5) | Skill/LLM writes the HTML each time (slow, not reproducible) |
| Multi-module subsystems | Panel lists their code modules; Code layers tab highlights their source roots (Q-1 superseded by Q-10) | Chooser dialog; separate focused L1 level |
| Theme | Light only | Dark and theme toggle (deferred, R-17) |

## 14. Deployment — Cloudflare Pages

### 14.1 Approach

Cloudflare Pages **Git integration**, serving the committed build output with no build step on Cloudflare:

| Setting | Value |
|---|---|
| Repository | the project's GitHub repository |
| Production branch | `refactor` for now (where finished work lands); switch to `main` once `refactor` is merged |
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `viewer/dist` |
| Root directory | `/` |
| Project name | `bbb-uml-viewer` (proposed; gives `https://bbb-uml-viewer.pages.dev`) |

Why: `viewer/dist/index.html` is already committed (§2) and self-contained, so Cloudflare only uploads one file. Building on Cloudflare would need Java, PlantUML and the rendered-SVG freshness logic in its image, for no gain (R-18.2). Every push to the production branch that changes `viewer/dist/` redeploys automatically (R-18.3); other branches get preview URLs (`<branch>.bbb-uml-viewer.pages.dev`) for free.

### 14.2 Routing, headers, content

- Hash routing (§6) means every deep link is a request for `/`; no `_redirects` or SPA fallback is needed (R-18.4).
- No `_headers` file in the first release; Cloudflare's defaults are fine for one static HTML file. (A CSP would have to allow inline script and style, since everything is inlined.)
- Only `viewer/dist/` is uploaded, so nothing else in the repository becomes public through the site (R-18.6). The repository itself is private (F-12); the site is deliberately public (Q-6), with no access control.

### 14.3 Fallback: direct upload

If the Git integration cannot be set up in time, deploy from a machine with Node:
```
npx wrangler@4 pages deploy viewer/dist --project-name=bbb-uml-viewer --branch=refactor
```
This needs a one-time `npx wrangler@4 login` by the user (interactive; run it with `! npx wrangler@4 login` in Claude Code). `wrangler` is not added to `package.json` (C-4); `make deploy` may wrap the command.

### 14.4 Who does what

| Step | Who |
|---|---|
| Create the Pages project and connect the repository (dashboard), or run `wrangler login` | **User** (needs their Cloudflare account; publishing is an outward-facing action) |
| Commit and push `viewer/dist/index.html` | Claude, in the build session |
| Verify the URL, a deep link and that the footer's content commit equals the local build's | Claude (Claude in Chrome) or the user |
| Record the URL in the log (Diagram Index) | Claude |
