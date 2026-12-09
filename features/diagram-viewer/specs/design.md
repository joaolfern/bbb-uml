# Diagram Viewer — Design

Status: draft, 2026-12-08; revised the same day for the user-mandated stack (React + Tailwind + Radix, requirement C-10) and the Q-1 answer; revised again 2026-12-08 for the user decisions on hosting (Cloudflare Pages, §14), visual similarity to the reference viewer (§9) and code location (`viewer/`, Q-4); refined 2026-12-08 for Q-6–Q-9 (public site, committed output with content-commit footer, presentation mode in the MVP, English UI) and content-based SVG freshness (F-11). Implements [requirements.md](requirements.md) (IDs `R-n`, `C-n`, `N-n` refer to it).

## 1. Overview

A React single-page app, styled with Tailwind and built from Radix primitives, shows one view at a time on a five-level ladder (L0 System → L4 Evidence) and moves between levels through hotspots, cards, the breadcrumb and the URL hash. Its content comes from one generated data file: a TypeScript script reads the manifest, the rendered SVGs, the `.puml` sources and the findings files, validates them, and writes `viewer/src/generated/data.json`. Vite bundles the app and the data into one self-contained `viewer/dist/index.html`.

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
- **Single file output.** `vite-plugin-singlefile` inlines JS, CSS and the JSON, so the result opens from `file://` with no network (C-3), as the previous design required.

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
| F-5 | 19 diagrams: 2 architecture views, 17 pattern diagrams; 10 snippets; rendered SVGs total ~390 KB | `diagrams/`, `findings/snippets/` | Fits inline in one file with the React bundle (R-14.2, N-1) |
| F-6 | Finding tables have the header `\| Pattern \| Central class \| Participants \| Evidence \| Confidence \| Presented \| Diagram \|`; central class is usually followed by its module in parentheses, e.g. `` `ResponseBuilder` (bbb-common-web) `` | `findings/facade.md` `## Findings` | Module assignment of rows (§8.3) |
| F-7 | Node 24.20 and npm 11.19 are installed; current versions: react 19.3, tailwindcss 4.3 (+ `@tailwindcss/vite`), radix-ui 1.8 (unified package), vite 8.4, `@vitejs/plugin-react` 6.3, vite-plugin-singlefile 2.3, react-markdown 10.1, remark-gfm 4.0, typescript 7.0, tsx 4.23, vitest 5.1 | `node --version`, `npm view <pkg> version` | Pinned majors in §7.1 |
| F-9 | The reference viewer (konraddzbik/architecture-diagram-skill, MIT) defines its look in CSS custom properties: dark default, a full `body.light` palette, `--radius` 14 px / `--radius-sm` 8 px, two shadow tiers, Space Grotesk + JetBrains Mono, a 48 px background grid, flow tabs with a `.num` badge, an 18 px-radius canvas card, a sticky 400 px side panel with dashed dividers, mono chips and `kbd` hints | `assets/template.html` lines 95–330, 535–700, 729–781 and `assets/css-tokens.css`, fetched 2026-12-08 | Similarity spec in §9 (R-19) |
| F-10 | `@fontsource/space-grotesk` 5.3 and `@fontsource/jetbrains-mono` 5.3 (OFL-1.1) and `wrangler` 4.172 exist on npm | `npm view`, 2026-12-08 | Bundled fonts (§9.2); optional direct-upload deploy (§14.3) |
| F-11 | Every rendered SVG carries `<?plantuml-src …?>`: the diagram text between `@startuml` and `@enduml` (with `!include` lines unexpanded), deflate-compressed and encoded in PlantUML's 64-character alphabet. Decoding the one in `strategy-RecordingService.svg` gives the `.puml` body | `diagrams/rendered/strategy-RecordingService.svg` decoded with Python `zlib` (raw deflate), 2026-12-08 | Freshness check by content, independent of mtimes and git history (§8.1) |
| F-12 | The GitHub repository `joaolfern/bbb-uml` is **private** (`gh repo view`, 2026-12-08); `bbb-source/` is a public upstream | `gh repo view --json visibility` | Publishing the viewer makes its content public; accepted (Q-6, §14.2) |
| F-8 | L1 covers only Core-JVM source roots; patterns also live in html5, record-and-playback, export-annotations | `view-module-layers.puml`, design-pattern evidence headers | L1 is skipped for non-JVM modules (§4.1) |

## 4. Navigation model

### 4.1 Path

The app state is a **path**: an ordered list of steps, one per level visited, e.g.

```
[ {L0}, {L1, focus:[CWJAVA,CWSCALA]}, {L2, module:"bbb-common-web"}, {L3, diagram:"strategy-RecordingService"}, {L4, diagram:"strategy-RecordingService"} ]
```

- The breadcrumb renders the path (R-4.1); the ladder highlights the last step's level and marks the others (R-2.2).
- Levels missing from the path between two steps are **skipped** (R-2.5): L0 → `html5 client` goes straight to L2, so the L1 rung shows "skipped".
- Going up (Backspace, breadcrumb) truncates the path (R-4.2).
- Index pages (ladder click on L2 or L3 without context) are steps with no selection: `{L2}`, `{L3}`.
- Every diagram has one **primary module** in the manifest; a deep link or search result builds the canonical path L0 → (L1 if the module is Core-JVM) → L2 module → L3 → L4 (R-10.2).

### 4.2 Hotspots on L0 (draft; Q-1 decided 2026-12-08: multi-module processes open L1 focused)

Component aliases are the ones in `view-system-pubsub.puml` (F-1). Processes that bundle several Core-JVM modules open L1 with their packages highlighted (Q-1, decided by the user 2026-12-08); single-module components open their L2 card; external software gets no hotspot.

| Alias | Label | Target |
|---|---|---|
| `WEB` | bbb-web | L1, focus `CTRL SVC GRV INIT CWJAVA CWSCALA CMSCALA CMJAVA` |
| `APPS` | akka-apps | L1, focus `AASCALA CMSCALA CMJAVA` |
| `FSESL` | akka-fsesl | L1, focus `AFSCALA AFJAVA FCJAVA CMSCALA CMJAVA` |
| `HTML5` | html5 client | L2 `bigbluebutton-html5` |
| `RAPC` | record-and-playback | L2 `record-and-playback` |
| `EAC` | export-annotations | L2 `bbb-export-annotations` |
| `MWC` | graphql-middleware | L2 `bbb-graphql-middleware` |
| `GAC` | graphql-actions | L2 `bbb-graphql-actions` |
| `HASURA` | Hasura (graphql-server) | L2 `bbb-graphql-server` |
| `LD` | learning-dashboard | L2 `bbb-learning-dashboard` |
| `SNC` | shared-notes-server | L2 `bbb-shared-notes-server` |
| `REDIS`, `PG`, `FS`, `PADS` | external | none |

### 4.3 Hotspots on L1

| Aliases | Module (L2) |
|---|---|
| `CTRL`, `SVC`, `GRV`, `INIT` | `bigbluebutton-web` |
| `CWJAVA`, `CWSCALA` | `bbb-common-web` |
| `CMSCALA`, `CMJAVA` | `bbb-common-message` |
| `AASCALA` | `akka-bbb-apps` |
| `AFSCALA`, `AFJAVA` | `akka-bbb-fsesl` |
| `FCJAVA` | `bbb-fsesl-client` |
| `IMEX` | `bbb-recording-imex` |

`focus` from L0 adds a highlight overlay to those packages and dims nothing else (C-2: overlays only).

### 4.4 L3 diagrams and their modules (draft)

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
  "levels": [                                                                // exactly L0..L4
    { "id": "L0", "name": "System",       "purpose": "Running subsystems and the channels between them" },
    { "id": "L1", "name": "Architecture", "purpose": "Layers of the Core-JVM source roots" },
    { "id": "L2", "name": "Module",       "purpose": "Patterns found in one module" },
    { "id": "L3", "name": "Design",       "purpose": "Pattern class diagrams, presented and rejected" },
    { "id": "L4", "name": "Evidence",     "purpose": "Code and findings behind a diagram" }
  ],
  "modules": [
    { "id": "bbb-common-web", "label": "bbb-common-web", "lang": "Java/Scala", "coreJvm": true }
  ],
  "diagrams": [
    { "id": "view-system-pubsub", "level": "L0",
      "puml": "diagrams/architecture/view-system-pubsub.puml",
      "title": "System communication", "description": "…",
      "hotspots": [
        { "alias": "WEB",   "to": { "level": "L1", "focus": ["CTRL", "SVC", "…"] } },
        { "alias": "HTML5", "to": { "level": "L2", "module": "bigbluebutton-html5" } }
      ] },
    { "id": "strategy-RecordingService", "level": "L3",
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

Kept from the 2026-12-05 decision: links between levels live outside the `.puml` (C-1), so lint and citation checks are unaffected and the diagrams stay pure UML. Hotspots target a **module id**, not a card, so L2 can later become `.puml` diagrams without touching L0/L1 (R-6.6).

### 5.3 Validation (build fails on any)

1. Every `diagrams/**/*.puml` except `style.iuml` appears exactly once; every `puml` path exists (R-1.3).
2. Level ids are L0–L4; there is exactly one L0 diagram and one L1 diagram; pattern diagrams are L3.
3. Every `module` and hotspot `to.module` is a declared module; every `focus` alias exists in the L1 SVG.
4. Every hotspot alias resolves in its SVG (§7.4) to exactly one element (R-3.6).
5. Every L3 diagram's `central` matches exactly one row in its findings file (Findings or Rejected table) — warning, not error, if zero (R-8.2 then shows "row not found").
6. `role: presented` appears at most once per pattern, and matches the row with `Presented = yes` (CLAUDE.md: at most one `yes`); rejected rows are allowed one presented rejection.
7. `snippet`, if given, exists.
8. **Reachability eval** (R-13.3): BFS from L0 over hotspots, L1 focus, module → its L3 diagrams, L3 → L4; every diagram and every module must be reached. Output lists unreached items.

## 6. URL hash

One canonical form per view, built from the path (R-9):

| View | Hash |
|---|---|
| L0 | `#/L0` |
| L1 (optionally focused) | `#/L1` · `#/L1?focus=CWJAVA,CWSCALA` |
| L2 index / card | `#/L2` · `#/L2/bbb-common-web` |
| L3 index / diagram | `#/L3` · `#/L3/strategy-RecordingService` |
| L4 | `#/L4/strategy-RecordingService` |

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
| dev: `vite` 8, `@vitejs/plugin-react` 6, `vite-plugin-singlefile` 2, `typescript` 7, `tsx` 4, `vitest` 5 | Build, data script, tests |

Not used, on purpose: a router library (the hash router is ~40 lines, §7.5), a state library (one `useReducer`), a pan/zoom library (§7.6; the gesture rules of R-5.4 are easier to own), icon packs (`@radix-ui/react-icons` is acceptable if needed, since it is part of Radix), any CSS-in-JS. Adding others needs a design change (C-4).

### 7.2 Layout

Composition follows the reference viewer (R-19.3, §9): header, then a three-column main area (layer ladder, canvas card, sticky side panel), then a hint line. The reference's horizontal flow tabs become the vertical layer ladder (R-2), in the same tab style.

```
  ( ● BIGBLUEBUTTON · REVERSE-ENGINEERED UML )                                  eyebrow pill (mono, uppercase)
  BBB architecture, layer by layer                                              h1, "layer by layer" in gradient accent
  From running subsystems down to the code behind each design pattern.          .sub (muted)

  System › Architecture › bbb-common-web › Strategy: RecordingService            <Breadcrumb> (mono, small)

┌──────────────┐ ╭──────────────────────────────────────────────╮ ╭────────────────────╮
│[L0] System  1│ │ L3 · DESIGN — PATTERN CLASS DIAGRAMS  [−][+] │ │ STRATEGY           │  <EvidencePanel> / info
│[L1] Archit. 1│ │                                              │ │ RecordingService   │  panel: sticky, 400 px,
│[L2] Module 15│ │        inline PlantUML SVG on white          │ │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ │  dashed dividers
│[L3] Design 17│ │        (pan / zoom, hotspot badges ⤵)         │ │ evidence of the    │
│[L4] Evidence │ │        faint 48 px grid behind the card       │ │ clicked element    │
└──────────────┘ ╰──────────────────────────────────────────────╯ │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ │
 ladder rungs =                                                    │ (presented)(confirmed)│ chips
 flow-tab style                                                    ╰────────────────────╯
  Navigate: [↑↓] levels · [Backspace] up · [/] find · [F] present · [?] keys    content abc1234 · 2026-12-09
```

- `<LayerLadder>`: five rungs stacked top to bottom (higher = more abstract), each a flow-tab-styled button: mono level code in the `.num` badge (`L0`…`L4`), name, count. Current rung = the reference's pressed tab (accent border, soft gradient, 4 px halo); rungs on the path get the accent border only; skipped rungs are dashed and muted (R-2.2, R-2.5).
- Main grid: `grid-cols-[13rem_minmax(0,1fr)_400px] gap-6`, max width 1480 px centred, like the reference's `main`. The side panel column is shown on L0, L1 and L3 (info + evidence); on L2 and L4 the content spans both right columns.
- Presentation mode (R-12, Must since Q-8): `F` requests fullscreen on the app root; the header collapses to the eyebrow + breadcrumb. Radix portals (`Dialog`, `Tooltip`) get the app root as `container` so they stay visible in fullscreen. S-priority extras: the ladder collapses to badges only (`4rem`, `L`) and the side panel becomes an overlay toggled with `E`.
- Second-half handover from the slides: the last slide links to `#/L0` on the published URL (or the committed file as fallback); the presenter presses `F` there.

### 7.3 Radix primitives used

| Need | Primitive | Where |
|---|---|---|
| Shortcut list (`?`, R-11) | `Dialog` | `<ShortcutsDialog>` |
| Find (`/`, R-10) | `Dialog` + listbox built on `ScrollArea` (focus kept in the input, `aria-activedescendant`) | `<FindDialog>` |
| Hotspot and rung labels | `Tooltip` (with `Tooltip.Provider` at the root) | `<Hotspot>`, `<LayerLadder>` |
| Presented Example section, collapsed (R-8.3) | `Collapsible` | `<EvidencePage>` |
| Card sections per pattern (R-6) | `Accordion` (`type="multiple"`, all open by default) | `<ModuleCard>` |
| Long panes | `ScrollArea` | `<EvidencePanel>`, `<EvidencePage>`, `<ModuleIndex>` |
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
- `useHashRoute()`: parses `location.hash` into a `Route`, subscribes to `hashchange`, exposes `navigate(route)` which sets `location.hash` (history entries for free, R-4.3). Unknown hash → L0 + toast-style message in `<Announcer>` (R-9.2).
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
 ├─ <Header/>                 eyebrow pill, h1 with gradient accent, subtitle (R-19.3)
 ├─ <LayerLadder/>            R-2
 ├─ <Breadcrumb/>             R-4
 ├─ <ViewHeader/>             level name + purpose (R-1.2), diagram status (R-7.1)
 ├─ <main> one of:
 │   ├─ <DiagramView/>        L0, L1, L3 → <DiagramCanvas/> (+ <Hotspot/>*, <EvidencePanel/>), <ZoomControls/>
 │   ├─ <ModuleIndex/>        L2 index → <ModuleCard/>*
 │   ├─ <ModuleCard/>         L2 card (R-6)
 │   ├─ <PatternIndex/>       L3 index (R-7.4)
 │   └─ <EvidencePage/>       L4 (R-8) → <FindingRow/>, <Markdown/>, Collapsible "Presented Example"
 ├─ <Footer/>                 content commit + date (R-14.4)
 ├─ <FindDialog/>  <ShortcutsDialog/>  <Announcer/>
```

Global shortcuts (one `keydown` listener in `<App>`, ignored when the event target is an input or a dialog is open, R-11.2): `?` help, `/` find, `F` fullscreen (Fullscreen API on the app root, R-12.1), `L` collapse ladder, `Backspace` / `Alt+↑` up, `+ - 0 1` and arrows forwarded to the active canvas.

### 7.8 Evidence side panel (R-7.3, S)

`build-data.ts` precomputes `data.evidence[diagram][line0] = string[]` from the `.puml`: for every declaration line, the contiguous block of `' evidence:` comment lines directly above it, with header abbreviations (`'   AB = akka-bbb-apps/src/…`, also directory abbreviations used as `CMR/File.scala:12`) expanded to full paths. A click on the base layer is delegated: `event.target.closest('[data-source-line]')` gives `N` (F-2), and `<EvidencePanel>` (a `ScrollArea`) shows `data.evidence[diagram][N]`. `path:line` tokens become links to the pinned GitHub commit (R-8.5). Empty block → "No evidence comment above this element".

### 7.9 L2 module card (R-6)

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
(Values illustrative; real ones come from the tables at build time.) Each pattern is an `Accordion` item; `▸` rows are links to L3; rows without diagram are plain text. Patterns are ordered as in the log's Patterns Summary. `<ModuleIndex>` lays cards out with `grid grid-cols-[repeat(auto-fill,minmax(22rem,1fr))] gap-4`.

### 7.10 L4 evidence page (R-8)

Sections, top to bottom: diagram thumbnail (C) · finding row as a `<dl>` (Pattern, Central class, Participants, Evidence, Confidence, Presented) · snippet through `<Markdown>` (`react-markdown` + `remark-gfm`; raw HTML disabled, which is the library default; code blocks in monospace; `path:line-line` headings linked) · "Presented Example" section of the findings file in a Radix `Collapsible`, closed by default (S). Each section shows its source file, so nothing on the page reads as the viewer's own claim (C-7).

## 8. Data generator `viewer/scripts/build-data.ts`

Run with `tsx`; Node built-ins only (`node:fs`, `node:path`, `node:child_process`), plus the shared `src/types.ts`.

### 8.1 Steps

1. Verify every `diagrams/**/*.puml` has an up-to-date SVG; fail if one is missing or stale (R-14.5). Staleness is decided by content (F-11): decode the SVG's `<?plantuml-src …?>` (PlantUML alphabet → bytes → raw inflate, `node:zlib` `inflateRawSync`) and compare it with the `.puml` text between `@startuml` and `@enduml` (line endings normalised, surrounding whitespace trimmed). This works on any clone and needs no Java. Limitation: `!include ../style.iuml` is stored unexpanded, so a change to `style.iuml` alone is not detected; `make viewer` runs `make render` first, which covers it locally. Rendering itself stays with the existing `make render` / `scripts/render_diagrams.sh`.
2. Load and validate the manifest (§5.3).
3. For each diagram: read the SVG (strip the XML prolog and `<?plantuml …?>` PI, keep everything else byte-for-byte), parse the `.puml` for labels and the evidence map (§7.8).
4. Parse the findings files (§8.3); read snippets and the "Presented Example" sections as raw Markdown strings (rendered in the browser, §7.10).
5. Compute counts per module × pattern × confidence, and the reachability eval.
6. Write `src/generated/data.json` (`ViewerData`), with the content commit in `build`: `git log -1 --format=%h%x09%cs -- diagrams findings viewer ':!viewer/dist'` (short hash and commit date of the last change to any input), and `dirty: true` if `git status --porcelain` lists changes under those paths. No wall-clock time (R-14.3, R-14.4). Without git (e.g. an exported tarball), `build` is `"unknown"` and a warning is printed.
7. Print a summary: diagrams, modules, hotspots, warnings; exit 1 on any error. `--check` validates without writing.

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
| `check` | `tsx scripts/build-data.ts --check && tsc --noEmit` |
| `dev` | `npm run data && vite` |
| `build` | `npm run data && tsc --noEmit && vite build` |
| `test` | `vitest run` |

`vite.config.ts`: plugins `react()`, `tailwindcss()`, `viteSingleFile()`; `build.outDir = 'dist'`, `build.assetsInlineLimit` high enough that nothing is emitted separately; `base: './'`.

`Makefile`:
```
viewer: render
	cd viewer && ( [ -d node_modules ] || npm ci ) && npm run build
```

## 9. Visual design — similar to the reference viewer

Light theme only (C-8). The look is taken from the reference viewer's light theme (R-19, F-9); the UML diagrams themselves stay black on white and are never restyled (C-2, R-19.4).

### 9.1 Tokens

Declared once in `src/index.css` with Tailwind 4's `@theme`, so they become utilities (`bg-panel`, `text-muted`, `border-border-2`, `rounded-card`). Values are the reference's `body.light` block, re-expressed as Tailwind theme variables (R-19.1, R-19.5):

```css
@import "tailwindcss";
/* Palette, radii, shadows and typefaces adapted from konraddzbik/architecture-diagram-skill
   (assets/css-tokens.css, body.light), MIT License, Copyright (c) 2026 Konrad Dzbik. */
@theme {
  --color-bg: #f6f7fa;        --color-bg-2: #ffffff;
  --color-panel: #ffffff;     --color-panel-2: #f1f3f8;
  --color-border: #e2e6ee;    --color-border-2: #c8d0dd;
  --color-text: #0f1419;      --color-muted: #555f70;     --color-dim: #5f6b7e;
  --color-accent-fg: #00714a; --color-accent-bg: rgb(0 179 119 / .12);
  --color-mode-a-fg: #1f5fc4; --color-mode-a-bg: rgb(42 111 219 / .12);
  --color-mode-b-fg: #6d28d9; --color-mode-b-bg: rgb(122 28 217 / .12);
  --color-user: #00b377;  --color-orch: #2a6fdb;   --color-compute: #d63a5f;
  --color-embed: #c98a00; --color-vector: #7a4ed1; --color-seed: #d96e2c; --color-ext: #64748b;
  --color-brand-violet: #7a1cd9; --color-brand-mint: #00b377;
  --radius-card: 18px; --radius-lg: 14px; --radius-sm: 8px;
  --shadow-soft: 0 4px 18px rgb(15 20 25 / .06);
  --shadow-pop: 0 0 0 1px rgb(15 20 25 / .04), 0 8px 24px rgb(15 20 25 / .08);
  --font-sans: "Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

Meaning in this viewer (the reference's role colours are reused for our own roles):

| Token | Used for |
|---|---|
| `accent-fg` / `accent-bg` | current rung, focus ring, links, hotspot outline and hover fill, PRESENTED chip |
| `brand-mint` | pressed-tab border and halo (current rung), eyebrow dot |
| `orch` | `finding` chip; L1 focus highlight (at 12 % alpha) |
| `compute` | `rejected` chip |
| `mode-a` / `mode-b` | confidence chips: `confirmed` = mode-a, `probable` = mode-b, `hypothesis` = `ext` |
| `ext` | skipped rungs, external components' (no hotspot) tooltip text |

### 9.2 Typography

- Space Grotesk 400/500/600 for text, JetBrains Mono 400/600 for captions, badges, breadcrumb, code, paths and chips — the reference's pairing (R-19.2).
- Bundled with `@fontsource/*` (latin subset, woff2) and inlined by the single-file build: no request to Google Fonts (C-3). About 150 KB base64 in total.
- `font-feature-settings: "ss01","ss02","cv11"` on `body`, as in the reference.
- Sizes: h1 `clamp(28px, 3.6vw, 44px)` weight 600, tracking −0.02em; subtitle 15 px muted; mono captions 11 px, uppercase, tracking 0.16em; base text 16 px (R-12.2).

### 9.3 Components, mapped to the reference

| Reference element (F-9) | Viewer element | Notes |
|---|---|---|
| `body` radial gradients + `body::before` 48 px grid with radial mask | page background | same three soft gradients (blue, violet, mint), grid lines `rgb(0 0 0 / .03)` |
| `header` · `.eyebrow` pill with glowing `.dot` · `h1 .accent` gradient · `.sub` | `<Header>` | eyebrow "BigBlueButton · reverse-engineered UML"; gradient accent `accent-fg → orch → brand-violet` |
| `.flowtab` + `.num`, `[aria-pressed=true]` | `<LayerLadder>` rungs | vertical instead of horizontal; `.num` shows `L0`…`L4` |
| `.canvas` (18 px radius, panel→bg-2 gradient, `shadow-soft`, inner grid) + `.canvas-title` | `<DiagramCanvas>` card + `<ViewHeader>` caption | the PlantUML SVG sits on its own white background inside the card |
| `aside` sticky panel, `.panel-head` dashed divider, `.panel-step` caption, `.panel-src` evidence lines, `.panel-meta` chips | `<EvidencePanel>` | `.panel-src` is a natural fit for evidence comments (`path:line` links in accent, dotted underline) |
| `.chip` | status and confidence chips | rounded full, mono 10.5 px |
| `.player button` | `<ZoomControls>` (Radix `Toolbar`) | same small bordered buttons |
| `.scenario-note` with `kbd` | hint line under the canvas | lists the main shortcuts (R-11) |
| `.node` card (`--radius`, `panel-2`, `shadow-pop`, role colour on hover) | `<ModuleCard>` on L2 | module cards borrow the node-card look; the L2 grid is the closest thing we have to the reference's node stage |
| focus ring `2px solid accent-fg` | all focusable elements, hotspots | R-16.1 |

Not reproduced (no counterpart in R): the flow/step player and animated packets, mode toggle, draggable nodes, the theme toggle (light only, C-8).

### 9.4 Rules

- Radix primitives are unstyled; each gets Tailwind classes, using Radix `data-state` attributes for states (`data-[state=open]:…`, `data-[highlighted]:…`).
- Status chips are text + colour, never colour alone.
- Tailwind's preflight must not touch the inlined SVG: the base layer gets `[&_svg]:max-w-none [&_svg]:h-auto`.
- Animations follow the reference's 0.2 s ease and are wrapped in `motion-safe:` (R-16.3).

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
| Similarity | screenshot of the viewer next to the reference template in light mode (open `template.html`, press `T`); compare palette, type, header, tabs, canvas, panel | R-19 |
| Published site | open the `*.pages.dev` URL and a deep link; footer content commit equals the local build's | R-18 |
| Walk-through rehearsal | second-half script (requirements §8 demo paths) in presentation mode, 1280×720 window, on the published URL | R-12 |

## 11. Implementation plan

Order chosen so that a usable viewer exists after step 5 even if the session ends early (C-9). The reference look (R-19) is built in from step 1, not added at the end, because it shapes every component.

| # | Step | Req. | Est. |
|---|---|---|---|
| 1 | Scaffold `viewer/` (Vite React-TS, Tailwind 4 with the §9.1 tokens, bundled fonts, `radix-ui`, single-file plugin), `types.ts`, `.gitignore`, `make viewer`; an empty page with the reference header and background opens from `file://` | R-14, R-19, C-3 | 45 min |
| 2 | `diagrams/viewer.json` from §4 tables; `build-data.ts`: freshness, manifest validation, SVG loading, labels, reachability eval, `data.json` | R-13, R-14 | 1 h |
| 3 | App shell: `useHashRoute`, `canonicalPath`, `<Header>`, `<LayerLadder>` (flow-tab style), `<Breadcrumb>`, `<ViewHeader>`, `<DiagramView>` in the canvas card with fit | R-1, R-2, R-4, R-9, R-19.3 | 1.5 h |
| 4 | `usePanZoom`, overlay layer and `<Hotspot>` (both resolution paths), L1 focus | R-3, R-5 | 1.5 h |
| 5 | `<ModuleIndex>`/`<ModuleCard>` (node-card look, diagrams only), `<PatternIndex>`, `<EvidencePage>` with row + snippet | R-6.1–2, R-7, R-8.1–2 | 1.5 h |
| 5b | Presentation mode core: `F` fullscreen with portal container, legibility at 1280×720 (Must since Q-8) | R-12.1, R-12.2 | 20 min |
| — | **MVP cut: demo paths pass, rehearsed in presentation mode** | §8 checklist | |
| 6 | Publish on Cloudflare Pages (§14): user creates the project; verify URL and deep link | R-18 | 20 min + user |
| 7 | Card counts and rows without diagram; Presented Example collapsible; GitHub links | R-6.3–4, R-8.3, R-8.5 | 1 h |
| 8 | Evidence side panel (reference `.panel-src` style) | R-7.3 | 45 min |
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
| Similarity pulls the design toward the reference's dark, animated style | R-19.4: UML diagrams and the requirements win; light palette only; player and animations not reproduced |
| Bundle size (React + Radix + markdown ≈ 250–350 KB, fonts ≈ 150 KB, SVG ≈ 390 KB) | Well under 3 MB (R-14.2); latin subsets only; only the Radix primitives of §7.3 imported |
| Cloudflare project not created in time (needs the user's account) | Step 6 is right after the MVP; fallback: open `viewer/dist/index.html` from disk at the class |
| The site is public while the repository is private (F-12) | Accepted by the user (Q-6, R-18.7). The site contains only what the viewer shows; nothing from `prompts/`, `plans/`, screenshots or `bbb-source/` (R-18.6) |
| Time: the class is on Thu 2026-12-10, and the stack adds scaffolding | MVP cut after step 5; S/C items are dropped first |

## 13. Decisions

| Decision | Chosen | Rejected alternatives |
|---|---|---|
| Front-end stack | React 19 + Tailwind 4 + Radix primitives (user decision 2026-12-08, C-10) | Vanilla JS + hand-written CSS (first draft of this design) |
| Look | Similar to the reference viewer, light palette (user decision 2026-12-08, R-19) | Own neutral palette (first draft); the reference's dark default (C-8) |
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
| L2 | Generated module cards | Module `.puml` per subsystem (possible later, R-6.6) |
| Generation | Deterministic build; skill maintains manifest and runs it (user decision 2026-12-08, Q-5) | Skill/LLM writes the HTML each time (slow, not reproducible) |
| L0 multi-module components | Open L1 with their packages highlighted (user decision 2026-12-08, Q-1) | Chooser dialog |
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
| Record the URL in the log (Diagram Index) and in the handoff | Claude |
