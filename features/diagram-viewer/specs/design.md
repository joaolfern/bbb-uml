# Diagram Viewer — Design

Status: draft, 2026-12-08; revised the same day for the user-mandated stack (React + Tailwind + Radix, requirement C-10) and the Q-1 answer. Implements [requirements.md](requirements.md) (IDs `R-n`, `C-n`, `N-n` refer to it).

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

`viewer/dist/index.html` is committed so the viewer opens without Node (e.g. on the presentation laptop).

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
| dev: `vite` 8, `@vitejs/plugin-react` 6, `vite-plugin-singlefile` 2, `typescript` 7, `tsx` 4, `vitest` 5 | Build, data script, tests |

Not used, on purpose: a router library (the hash router is ~40 lines, §7.5), a state library (one `useReducer`), a pan/zoom library (§7.6; the gesture rules of R-5.4 are easier to own), icon packs (`@radix-ui/react-icons` is acceptable if needed, since it is part of Radix), any CSS-in-JS. Adding others needs a design change (C-4).

### 7.2 Layout

```
┌────────────┬───────────────────────────────────────────────────────────────┐
│ BBB · UML  │ System › Architecture › bbb-common-web › Strategy: Recording… │  <Breadcrumb>
│            ├───────────────────────────────────────────────────────────────┤
│ ● L0 System│ L3 Design — Pattern class diagrams          [Evidence ▸] [⤢]  │  <ViewHeader>
│ │ 1        │ Strategy · RecordingService · PRESENTED · confirmed           │
│ ● L1 Arch. │┌─────────────────────────────────────────────┐┌─────────────┐ │
│ │ 1        ││                                             ││ Evidence of │ │
│ ● L2 Module││           inline PlantUML SVG               ││ clicked     │ │  <EvidencePanel>
│ │ 14       ││        (pan / zoom, hotspot badges ⤵)        ││ element     │ │  (R-7.3, S)
│ ◉ L3 Design│└─────────────────────────────────────────────┘└─────────────┘ │
│ │ 17       │                                                               │
│ ○ L4 Evid. │                                        [−] 85 % [+] [fit]     │  <ZoomControls>
├────────────┴───────────────────────────────────────────────────────────────┤
│ built 2026-12-09 14:02 · commit abc1234 · ? shortcuts                      │  <Footer> (R-14.4)
└────────────────────────────────────────────────────────────────────────────┘
 ◉ current   ● on path   ○ available   ◌ skipped (dashed)
```

`<LayerLadder>` is a vertical line with five rungs, top to bottom, so "higher level = more abstract" is literal. A short connector from the current rung to the main pane ties the view to its level. CSS grid: `grid-cols-[14rem_1fr] grid-rows-[auto_1fr_auto]`; in presentation mode the ladder column shrinks to `4rem` (R-12.3).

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
 ├─ <LayerLadder/>            R-2
 ├─ <Breadcrumb/>             R-4
 ├─ <ViewHeader/>             level name + purpose (R-1.2), diagram status (R-7.1)
 ├─ <main> one of:
 │   ├─ <DiagramView/>        L0, L1, L3 → <DiagramCanvas/> (+ <Hotspot/>*, <EvidencePanel/>), <ZoomControls/>
 │   ├─ <ModuleIndex/>        L2 index → <ModuleCard/>*
 │   ├─ <ModuleCard/>         L2 card (R-6)
 │   ├─ <PatternIndex/>       L3 index (R-7.4)
 │   └─ <EvidencePage/>       L4 (R-8) → <FindingRow/>, <Markdown/>, Collapsible "Presented Example"
 ├─ <Footer/>                 build time + commit (R-14.4)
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

1. Verify every `diagrams/**/*.puml` has an up-to-date SVG; fail if one is missing or older than its `.puml` (R-14.5). Rendering itself stays with the existing `make render` / `scripts/render_diagrams.sh`, which `make viewer` runs first.
2. Load and validate the manifest (§5.3).
3. For each diagram: read the SVG (strip the XML prolog and `<?plantuml …?>` PI, keep everything else byte-for-byte), parse the `.puml` for labels and the evidence map (§7.8).
4. Parse the findings files (§8.3); read snippets and the "Presented Example" sections as raw Markdown strings (rendered in the browser, §7.10).
5. Compute counts per module × pattern × confidence, and the reachability eval.
6. Write `src/generated/data.json` (`ViewerData`), with build time and `git rev-parse --short HEAD` in `build`.
7. Print a summary: diagrams, modules, hotspots, warnings; exit 1 on any error. `--check` validates without writing.

### 8.2 Determinism (R-14.3)

Stable key order (manifest order; object keys sorted when serialising), no random ids, `npm ci` from the committed lockfile, Vite build without content hashes in names (single file anyway). Build time and commit live only in `data.build`.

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

## 9. Visual design

Light theme only (C-8). Diagrams are black-on-white UML, so the chrome stays quiet and lets them dominate. Tokens are declared once in `src/index.css` with Tailwind 4's `@theme`, so they become utilities (`bg-paper`, `text-muted`, `ring-accent`):

```css
@import "tailwindcss";
@theme {
  --color-bg: #f6f5f1;          /* page */
  --color-paper: #ffffff;       /* diagram pane, cards */
  --color-ink: #1d1d1b;         /* text */
  --color-muted: #6b6a65;       /* secondary text, skipped rungs */
  --color-rule: #d9d6cc;        /* borders */
  --color-accent: #1f5fbf;      /* current rung, links, focus ring, hotspot outline */
  --color-accent-soft: #1f5fbf1f; /* hotspot hover fill, L1 focus highlight */
  --color-presented: #2e7d32;   /* PRESENTED tag */
  --color-rejected: #b3261e;    /* REJECTED tag */
  --font-sans: system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

- No web fonts (C-3). Base 16 px, ladder 15 px (R-12.2).
- Radix primitives are unstyled; each gets Tailwind classes, using Radix `data-state` attributes for states (`data-[state=open]:…`, `data-[highlighted]:…`).
- Focus: `focus-visible:ring-2 ring-accent ring-offset-2` everywhere, including hotspots (SVG `rect` uses `outline` via the same token).
- Level colour is **not** used to tint diagrams; the level is shown by the ladder and the view header only. Status tags are text + colour.
- Tailwind's preflight does not touch the inlined SVG's own attributes; the base layer gets `[&_svg]:max-w-none` so preflight's `max-width: 100%` on `svg` does not shrink diagrams.

## 10. Testing

| Check | How | Req. |
|---|---|---|
| Manifest validation, reachability eval | `npm run check` (also part of every build) | R-13, R-15.2 |
| Hotspot resolution for every manifest hotspot | build (text matching) + browser smoke test | R-3.6 |
| SVG untouched | build asserts the inlined SVG equals the file minus prolog/PI | C-2 |
| Types | `tsc --noEmit` in `build` and `check` | N-3 |
| Parsers (findings tables, evidence comments, abbreviations) | Vitest on the real files in `findings/` and `diagrams/` (S) | R-6.3, R-7.3 |
| Single file | after `vite build`, assert `dist/` contains only `index.html` and it has no `src=`/`href=` to relative or remote assets | R-14.2, C-3 |
| Offline | open `viewer/dist/index.html` with network disabled; console clean (Claude in Chrome: `read_console_messages`) | C-3 |
| Demo paths | the two paths of requirements §8, mouse and keyboard; recorded as a GIF | R-2–R-5 |
| Projector legibility | manual, 1280×720 window | R-12 |

## 11. Implementation plan

Order chosen so that a usable viewer exists after step 5 even if the session ends early (C-9).

| # | Step | Req. | Est. |
|---|---|---|---|
| 1 | Scaffold `viewer/` (Vite React-TS, Tailwind 4, `radix-ui`, single-file plugin), `types.ts`, `.gitignore`, `make viewer`; build an empty page that opens from `file://` | R-14, C-3 | 30 min |
| 2 | `diagrams/viewer.json` from §4 tables; `build-data.ts`: manifest validation, SVG loading, labels, reachability eval, `data.json` | R-13, R-14 | 1 h |
| 3 | App shell: `useHashRoute`, `canonicalPath`, `<LayerLadder>`, `<Breadcrumb>`, `<ViewHeader>`, `<DiagramView>` with fit | R-1, R-2, R-4, R-9 | 1.5 h |
| 4 | `usePanZoom`, overlay layer and `<Hotspot>` (both resolution paths), L1 focus | R-3, R-5 | 1.5 h |
| 5 | `<ModuleIndex>`/`<ModuleCard>` (diagrams only), `<PatternIndex>`, `<EvidencePage>` with row + snippet | R-6.1–2, R-7, R-8.1–2 | 1.5 h |
| — | **MVP cut: demo paths pass** | §8 checklist | |
| 6 | Card counts and rows without diagram; Presented Example collapsible; GitHub links | R-6.3–4, R-8.3, R-8.5 | 1 h |
| 7 | Evidence side panel | R-7.3 | 45 min |
| 8 | `<FindDialog>`, `<ShortcutsDialog>`, presentation mode, accessibility pass | R-10–R-12, R-16 | 1 h |
| 9 | Skill `build-diagram-viewer` via skill-creator; Vitest parser tests; log Diagram Index entry for the viewer | R-15 | 45 min |

## 12. Risks

| Risk | Mitigation |
|---|---|
| Label-text fallback (§7.4 step 2) fails on a long or wrapped package label | Build pre-check names the alias; fix by matching on the first `<text>` line, or with an explicit `"label"` override for that hotspot in the manifest |
| PlantUML upgrade changes SVG attributes (F-1, F-2) | Resolution errors fail the build loudly; PlantUML version is printed in the build summary |
| Findings tables drift in format during the last searches | Parser warnings degrade one card only (N-5); counts are S-priority |
| Inline SVG ids collide between diagrams (`ent0002` exists in every SVG) | Only one base layer is mounted at a time; overlay ids use a `vw-` prefix |
| Radix portals (Dialog, Tooltip) render outside the fullscreen element and disappear in presentation mode | Request fullscreen on `document.documentElement`, or pass the app root as `container` to each `Portal` |
| `npm ci` needs network on a fresh machine | `viewer/dist/index.html` is committed; the presentation does not depend on building |
| Bundle size (React + Radix + markdown ≈ 250–350 KB minified, plus ~390 KB SVG) | Well under the 3 MB of R-14.2; only the Radix primitives in §7.3 are imported, so tree-shaking drops the rest |
| Time: the class is on Thu 2026-12-10, and the stack adds scaffolding | MVP cut after step 5; S/C items are dropped first |

## 13. Decisions

| Decision | Chosen | Rejected alternatives |
|---|---|---|
| Front-end stack | React 19 + Tailwind 4 + Radix primitives (user decision 2026-12-08, C-10) | Vanilla JS + hand-written CSS (previous draft of this design) |
| Viewer toolchain | Node/TypeScript under `viewer/`, types shared between generator and app | Python generator feeding a React app (two languages for one schema) |
| Bundle format | One file via `vite-plugin-singlefile` | Multi-file `dist/` (breaks `file://` module loading, C-3) |
| Markdown | `react-markdown` + `remark-gfm` at runtime | Own Markdown-subset renderer (more code, HTML-string injection) |
| Routing / state | Own hash hook + `useReducer` | react-router, Zustand/Redux (not needed for six view kinds) |
| Pan / zoom | Own `usePanZoom` hook | `react-zoom-pan-pinch` (extra dependency; click-vs-drag rule R-5.4 still custom) |
| Diagram format in the page | Inline PlantUML SVG, untouched, with a React overlay layer | Mermaid conversion (loses notation, second source); `<img>`/`<object>` (no hotspots, no text search); parsing SVG into React elements (risks altering it, C-2) |
| Level links | Manifest `diagrams/viewer.json` | `[[url]]` in `.puml` (breaks C-1) |
| L2 | Generated module cards | Module `.puml` per subsystem (possible later, R-6.6) |
| Generation | Deterministic build; skill maintains manifest and runs it | Skill/LLM writes the HTML each time (slow, not reproducible) |
| L0 multi-module components | Open L1 with their packages highlighted (user decision 2026-12-08, Q-1) | Chooser dialog |
| Base | Own shell borrowing ideas from konraddzbik/architecture-diagram-skill (tokens, hash deep links, shortcut overlay, live region) | Its template as-is (node/flow engine, no drill-down, no pan/zoom); Structurizr/LikeC4/C4Drill (need a C4 model) |
| Theme | Light only | Dark (deferred, R-17) |
