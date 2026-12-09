# Diagram Viewer — Design

Status: draft, 2026-12-08. Implements [requirements.md](requirements.md) (IDs `R-n`, `C-n`, `N-n` refer to it).

## 1. Overview

A Python generator reads the manifest, the rendered SVGs, the `.puml` sources and the findings files, and writes one self-contained `viewer/index.html`. In the browser, a small vanilla-JS app shows one view at a time on a five-level ladder (L0 System → L4 Evidence) and moves between levels through hotspots, cards, the breadcrumb and the URL hash.

```
diagrams/**/*.puml ──(PlantUML, existing make render)──► diagrams/rendered/*.svg ─┐
diagrams/viewer.json  (levels, modules, diagrams, hotspots) ──────────────────────┤
findings/<pattern>.md (Findings / Rejected tables, Presented Example) ────────────┼─► scripts/build_viewer.py ─► viewer/index.html
findings/snippets/*.md ───────────────────────────────────────────────────────────┤        │
diagrams/**/*.puml    (evidence comments, labels, abbreviations) ─────────────────┘        └─► stdout: errors, warnings, reachability eval
```

Why this shape:
- **Generated, not hand-written HTML.** Diagrams change until Wednesday; one command rebuilds everything (R-14).
- **Deterministic script, skill on top.** The original plan named a skill `build-diagram-viewer` that "writes `viewer/index.html`". A model regenerating a 2,000-line page on every diagram change is slow, costly and not reproducible (R-14.3). So the HTML comes from a script; the skill only maintains the manifest and runs the script (R-15).
- **SVG inline, never converted** (C-2, decision of 2026-12-05). The SVG is vector, text stays selectable, and PlantUML already writes the metadata the viewer needs (§7.3).

## 2. Repository layout

| Path | Kind | Purpose |
|---|---|---|
| `diagrams/viewer.json` | new, hand-maintained | Manifest (§5) |
| `scripts/build_viewer.py` | new | Generator + validator + eval (§8) |
| `viewer/src/template.html` | new | Page skeleton with `/*@CSS@*/`, `/*@JS@*/`, `/*@DATA@*/` slots |
| `viewer/src/viewer.css` | new | Styles (§9) |
| `viewer/src/viewer.js` | new | Front-end app (§7) |
| `viewer/index.html` | generated, committed | The deliverable; opens from disk |
| `.claude/skills/build-diagram-viewer/SKILL.md` | new (skill-creator) | R-15 |
| `Makefile` | changed | `viewer: render` target running the generator |

The generator inlines the three `viewer/src/` files, so the front-end is edited as normal files but shipped as one (R-14.2). `viewer/index.html` is committed so it can be opened without building (and on the presentation laptop).

## 3. Existing inputs and verified facts

Facts checked on 2026-12-08 against the files in this repository; the design depends on them.

| # | Fact | Checked in | Consequence |
|---|---|---|---|
| F-1 | PlantUML 1.2026.9 writes `data-qualified-name="<alias>"` on entities, clusters and nested elements (`REDIS.C_TOAPPS`, `Clients.OutMsgRouter`) | `diagrams/rendered/view-system-pubsub.svg`, `adapter-OutMessageGatewayImp.svg` | Hotspots are bound by alias (§7.3) |
| F-2 | `data-source-line` on an element is the **0-based** `.puml` line of its declaration (`OutMsgRouter`: `data-source-line="17"`, declared on line 18; its `' evidence:` on line 17) | `adapter-OutMessageGatewayImp.puml:17-18` vs. its SVG | Click → evidence comments (R-7.3, §7.5) |
| F-3 | **Empty packages are not emitted as `<g>` groups**: in `view-module-layers.svg` the 13 packages (`CTRL`, `CWJAVA`, …) have no `data-qualified-name`; only frames `L1`–`L5` and the links (`<!--link CTRL to SVC-->`, `data-entity-1="ent0002"`) carry ids | `diagrams/rendered/view-module-layers.svg` | Fallback resolution by label text (§7.3) |
| F-4 | Links carry `data-entity-1/2`, `data-link-type` and a comment `<!--link A to B-->` | same | Could highlight edges between highlighted elements (not needed for R) |
| F-5 | 19 diagrams: 2 architecture views, 17 pattern diagrams; 10 snippets; rendered SVGs total ~390 KB | `diagrams/`, `findings/snippets/` | Fits inline in one file (R-14.2, N-1) |
| F-6 | Finding tables have the header `\| Pattern \| Central class \| Participants \| Evidence \| Confidence \| Presented \| Diagram \|`; central class is usually followed by its module in parentheses, e.g. `` `ResponseBuilder` (bbb-common-web) `` | `findings/facade.md` `## Findings` | Module assignment of rows (§8.3) |
| F-7 | Python has no `markdown` package; Node is installed but not a project dependency | `python3 -c "import markdown"` fails | Own Markdown-subset renderer (§8.4), C-4 |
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

### 4.2 Hotspots on L0 (draft, to confirm when the manifest is written)

Component aliases are the ones in `view-system-pubsub.puml` (F-1). Processes that bundle several Core-JVM modules open L1 with their packages highlighted (open question Q-1); single-module components open their L2 card; external software gets no hotspot.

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

### 5.1 Schema (informal)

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
4. Every hotspot alias resolves in its SVG (§7.3) to exactly one element (R-3.6).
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

### 7.1 Layout

```
┌────────────┬───────────────────────────────────────────────────────────────┐
│ BBB · UML  │ System › Architecture › bbb-common-web › Strategy: Recording… │  breadcrumb
│            ├───────────────────────────────────────────────────────────────┤
│ ● L0 System│ L3 Design — Pattern class diagrams          [Evidence ▸] [⤢]  │  view header
│ │ 1        │ Strategy · RecordingService · PRESENTED · confirmed           │
│ ● L1 Arch. │┌─────────────────────────────────────────────┐┌─────────────┐ │
│ │ 1        ││                                             ││ Evidence of │ │
│ ● L2 Module││           inline PlantUML SVG               ││ clicked     │ │  side panel
│ │ 14       ││        (pan / zoom, hotspot badges ⤵)        ││ element     │ │  (R-7.3, S)
│ ◉ L3 Design│└─────────────────────────────────────────────┘└─────────────┘ │
│ │ 17       │                                                               │
│ ○ L4 Evid. │                                        [−] 85 % [+] [fit]     │
├────────────┴───────────────────────────────────────────────────────────────┤
│ built 2026-12-09 14:02 · commit abc1234 · ? shortcuts                      │  footer (R-14.4)
└────────────────────────────────────────────────────────────────────────────┘
 ◉ current   ● on path   ○ available   ◌ skipped (dashed)
```

The ladder is a vertical line with five rungs, top to bottom, so "higher level = more abstract" is literal. A short connector from the current rung to the main pane ties the view to its level.

### 7.2 Modules of `viewer.js`

One file, plain functions, no framework (N-3). About 600–800 lines.

| Part | Responsibility |
|---|---|
| `DATA` | JSON injected by the build: manifest, per-diagram SVG strings, evidence maps, finding rows, rendered snippet HTML, counts, build info |
| `router` | parse/format hash (§6), build canonical path, `hashchange` → `render()` |
| `ladder`, `breadcrumb` | render from path; keyboard and click handlers (R-2, R-4) |
| `views.diagram` | inject SVG, attach pan/zoom, resolve hotspots, draw overlays (L0, L1, L3) |
| `views.moduleIndex`, `views.moduleCard` | L2 (R-6) |
| `views.patternIndex` | L3 index (R-7.4) |
| `views.evidence` | L4 (R-8) |
| `panzoom` | §7.4 |
| `hotspots` | §7.3 |
| `search` | `/` palette over a prebuilt index (R-10, S) |
| `keys` | global shortcuts, `?` help overlay (R-11) |

Borrowed from konraddzbik/architecture-diagram-skill (MIT, N-4): only the shell ideas — CSS custom-property tokens, hash deep links, shortcut overlay, `aria-live` announcer, reduced-motion handling. Its flow/step engine is not used. Drill badge and breadcrumb follow the C4 tools' convention (research report 2026-12-05).

### 7.3 Hotspot resolution

For each manifest hotspot, at render time:

1. `svg.querySelector('[data-qualified-name="<alias>"]')` (F-1). Nested aliases are written in the manifest as the plain alias; the resolver also accepts `*.<alias>` suffix matches if exactly one exists.
2. Otherwise (F-3, empty packages): take the element's display label from the `.puml` (`package "bbb-common-web/src/main/java" as CWJAVA` → label), which the build stores in `DATA.labels[diagram][alias]`; find the single `<text>` whose text content equals the label (PlantUML may split long labels across several `<text>` nodes — the build pre-checks the match, §5.3-4); the hotspot area is the bounding box of the smallest preceding shape (`path`, `rect`, `polygon`) whose box contains the text's box, else the text box padded by 8 px.
3. Draw a transparent `<rect>` over the area in an overlay `<g class="vw-hotspots">` appended **after** the PlantUML content (C-2), with `tabindex="0"`, `role="link"`, `aria-label="<label> — open <target>"`, and a small badge (⤵ in a circle) at its top-right corner.

The build runs the same matching in Python on the SVG text (step 1 by attribute, step 2 by exact `<text>` content) to fail early (R-3.6); the geometry is computed only in the browser (`getBBox()`).

### 7.4 Pan and zoom

Hand-written, ~120 lines, no library (C-3, C-4): the SVG keeps its own `viewBox`; the app wraps the PlantUML `<g>` in a `<g transform="translate(x,y) scale(s)">` and resizes the SVG to the pane.
- Wheel: `s *= exp(-deltaY * 0.0015)`, clamped to 0.1–8, anchored at the pointer (R-5.2, R-5.5); `ctrlKey` wheel (trackpad pinch) uses the same path.
- Pointer drag pans; a pointer-up with total movement < 4 px is forwarded as a click (R-5.4).
- Keys `+ - 0 1` and arrows; `0` = fit with 24 px margin.
- Transform is applied on `requestAnimationFrame`; no CSS transition when `prefers-reduced-motion` (R-16.3).

### 7.5 Evidence side panel (R-7.3, S)

The build precomputes `DATA.evidence[diagram][line0] = [strings]` from the `.puml`: for every declaration line, the contiguous block of `' evidence:` comment lines directly above it, with header abbreviations (`'   AB = akka-bbb-apps/src/…`, also directory abbreviations used as `CMR/File.scala:12`) expanded to full paths. A click on an element with `data-source-line=N` (F-2) shows `DATA.evidence[diagram][N]`; `path:line` tokens link to the pinned GitHub commit (R-8.5). Elements whose block is empty show "No evidence comment above this element" — which also makes gaps visible to the authors.

### 7.6 L2 module card (R-6)

```
┌ bbb-common-web ─────────────────────────────── Java/Scala · Core-JVM ┐
│ Facade           ▸ BbbWebApiGWApp            PRESENTED  confirmed     │
│                  ▸ DataStore                 finding    confirmed     │
│                  ▸ DocumentConversionServiceImp, ResponseBuilder …    │
│                    3 more rows without diagram (2 confirmed, 1 prob.) │
│ Factory Method   ▸ ValidationService         PRESENTED  confirmed     │
│ Singleton        ▸ DataStore                 PRESENTED  confirmed     │
│ Strategy         ▸ RecordingService          PRESENTED  confirmed     │
│ rejected: 0                                                           │
└───────────────────────────────────────────────────────────────────────┘
```
(Values illustrative; real ones come from the tables at build time.) `▸` rows are links to L3; rows without diagram are plain text. Patterns are ordered as in the log's Patterns Summary.

### 7.7 L4 evidence page (R-8)

Sections, top to bottom: diagram thumbnail (C) · finding row as a definition list (Pattern, Central class, Participants, Evidence, Confidence, Presented) · snippet (rendered Markdown, code in monospace with the `path:line-line` headings as links) · "Presented Example" section of the findings file, in a collapsed `<details>` (S). A banner states the source file of each section, so nothing on the page reads as the viewer's own claim (C-7).

## 8. Generator `scripts/build_viewer.py`

### 8.1 Steps

1. Run `scripts/render_diagrams.sh`-equivalent for stale files only (reuse the mtime logic of `.claude/hooks/render_puml.py`); fail if an SVG is still missing or stale (R-14.5). `--no-render` skips this for machines without Java.
2. Load and validate the manifest (§5.3).
3. For each diagram: read SVG (strip the XML prolog and `<?plantuml …?>` PI, keep everything else byte-for-byte), parse the `.puml` for labels and the evidence map (§7.5).
4. Parse the findings files (§8.3) and snippets (§8.4).
5. Compute counts per module × pattern × confidence, and the reachability eval.
6. Fill `template.html` (inline CSS, JS, `DATA` as JSON in `<script type="application/json" id="vw-data">`), write `viewer/index.html`.
7. Print a summary: diagrams, modules, hotspots, warnings; exit 1 on any error.

### 8.2 Determinism (R-14.3)

Sorted keys in JSON, stable iteration order (manifest order), no random ids; build time and `git rev-parse --short HEAD` go into one `DATA.build` field only.

### 8.3 Findings tables

Locate the `## Findings` and `## Rejected Candidates` sections; parse GitHub pipe tables (split on unescaped `|`, respecting backticks). For each row: central class = first backtick span of the "Central class" cell; module = the parenthesised text right after it when it equals a declared module id, else the first path segment of the first `path:line` in the Evidence cell that equals a module id, else `Unassigned` + warning (Q-3). Rejected rows use the `Candidate` column. A table that cannot be parsed yields a warning and a "could not be parsed" card entry (N-5).

### 8.4 Markdown subset

Headings, paragraphs, `-`/`*`/`1.` lists (one nesting level), pipe tables, fenced code (language class kept, contents HTML-escaped, no highlighting), inline code, `**bold**`, `*em*`, links (relative links to repo files are shown as text with the path; `http(s)` links open in a new tab). Anything else is shown escaped as text. ~150 lines; good enough for the snippet and findings files, which use only these constructs.

## 9. Visual design

Light theme only (C-8). Diagrams are black-on-white UML, so the chrome stays quiet and lets them dominate.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f6f5f1` | page |
| `--paper` | `#ffffff` | diagram pane, cards |
| `--ink` | `#1d1d1b` | text |
| `--muted` | `#6b6a65` | secondary text, skipped rungs |
| `--rule` | `#d9d6cc` | borders |
| `--accent` | `#1f5fbf` | current rung, links, focus ring, hotspot outline |
| `--accent-soft` | `#1f5fbf1f` | hotspot hover fill, L1 focus highlight |
| `--presented` | `#2e7d32` | PRESENTED tag |
| `--rejected` | `#b3261e` | REJECTED tag |

- Font: system UI stack for chrome, `ui-monospace` stack for code and paths (no web fonts, C-3). Base 16 px, ladder 15 px (R-12.2).
- Level colour is **not** used to tint diagrams; the level is shown by the ladder and the view header only.
- Status tags are text + colour (not colour alone).

## 10. Testing

| Check | How | Req. |
|---|---|---|
| Manifest validation, reachability eval | part of every build; also `python3 scripts/build_viewer.py --check` (no output written) | R-13, R-15.2 |
| Hotspot resolution for every manifest hotspot | build (Python matching) + browser smoke test | R-3.6 |
| SVG untouched | build asserts the inlined SVG equals the file minus prolog/PI | C-2 |
| Offline | open `viewer/index.html` with network disabled; console has no errors (Claude in Chrome: `read_console_messages`) | C-3 |
| Demo paths | the two paths of requirements §8, mouse and keyboard; recorded as a GIF for the record | R-2–R-5 |
| Projector legibility | manual, 1280×720 window | R-12 |

No unit-test framework is added; the generator's checks are its tests.

## 11. Implementation plan

Order chosen so that a usable viewer exists after step 5 even if the session ends early (C-9).

| # | Step | Req. | Est. |
|---|---|---|---|
| 1 | Write `diagrams/viewer.json` from §4 tables; confirm the Q-1 default | R-13 | 30 min |
| 2 | `build_viewer.py`: manifest validation, SVG loading, `DATA`, template fill, reachability eval | R-13, R-14 | 1 h |
| 3 | Front-end shell: ladder, breadcrumb, router, L0/L1/L3 diagram view with fit | R-1, R-2, R-4, R-9 | 1.5 h |
| 4 | Pan/zoom and hotspots (both resolution paths), L1 focus | R-3, R-5 | 1.5 h |
| 5 | L2 cards (diagrams only), L3 index, L4 with row + snippet | R-6.1–2, R-7, R-8.1–2 | 1.5 h |
| — | **MVP cut: demo paths pass** | §8 checklist | |
| 6 | Card counts and rows without diagram; Presented Example section; GitHub links | R-6.3–4, R-8.3, R-8.5 | 1 h |
| 7 | Evidence side panel | R-7.3 | 45 min |
| 8 | Search, presentation mode, accessibility pass | R-10, R-12, R-16 | 1 h |
| 9 | Skill `build-diagram-viewer` via skill-creator; `make viewer`; log Diagram Index entry for the viewer | R-15 | 30 min |

## 12. Risks

| Risk | Mitigation |
|---|---|
| Label-text fallback (§7.3 step 2) fails on a long or wrapped package label | Build pre-check names the alias; fix by matching on the first `<text>` line, or by giving that hotspot an explicit `"label"` override in the manifest |
| PlantUML upgrade changes SVG attributes (F-1, F-2) | Facts are re-checked by the build (resolution errors fail loudly); PlantUML version is shown in the build summary |
| Findings tables drift in format during the last searches | Parser warnings degrade one card only (N-5); counts are S-priority |
| Inline SVG ids collide between diagrams (`ent0002` exists in every SVG) | Only one SVG is in the DOM at a time; overlays use `vw-` prefixed ids |
| Time: the class is on Thu 2026-12-10 | MVP cut after step 5; S/C items are dropped first |

## 13. Decisions

| Decision | Chosen | Rejected alternatives |
|---|---|---|
| Diagram format in the page | Inline PlantUML SVG | Mermaid conversion (loses notation, second source); `<img>`/`<object>` (no hotspots, no text search) |
| Level links | Manifest `diagrams/viewer.json` | `[[url]]` in `.puml` (breaks C-1) |
| L2 | Generated module cards | Module `.puml` per subsystem (more diagram work; possible later, R-6.6) |
| Generation | Deterministic Python script; skill maintains manifest and runs it | Skill/LLM writes the HTML each time (slow, not reproducible) |
| Front-end stack | Vanilla JS + CSS, inlined | React/Vite (npm build, C-4); svg-pan-zoom/D3 (network or vendoring for ~120 lines of logic) |
| Base | Own shell borrowing ideas from konraddzbik/architecture-diagram-skill | Its template as-is (node/flow engine, no drill-down, no pan/zoom); Structurizr/LikeC4/C4Drill (need a C4 model) |
| Theme | Light only | Dark (deferred, R-17) |
