---
name: build-diagram-viewer
description: Use whenever a diagram under diagrams/ is added, renamed, removed or re-rendered, a findings/<pattern>.md row or a snippet changes, or the user asks to rebuild, update or publish the diagram viewer (viewer/, viewer/dist/index.html, the Cloudflare Pages site). Keeps diagrams/viewer.json in step with diagrams/ and rebuilds the viewer (index.html plus the generated prompt-history files); its check is the reachability eval of `npm run check`.
---

Keeps the diagram viewer (specs: `features/diagram-viewer/specs/`) in step with the analysis. The viewer is generated: never edit `viewer/dist/index.html` or `viewer/src/generated/` by hand, and never change a `.puml` or anything in `bbb-source/` for the viewer's sake (requirements C-1, C-5).

## What feeds the build

| Input | Read by | Why it matters |
|---|---|---|
| `diagrams/viewer.json` | `viewer/scripts/build-data.ts` | The only file that places diagrams on levels and links them (manifest, design §5) |
| `diagrams/**/*.puml`, `diagrams/rendered/*.svg` | same | SVG shown untouched; freshness checked against the source PlantUML embeds in each SVG |
| `findings/<pattern>.md` | same | Finding / rejected rows, counts per module, Presented Example drawer |
| `findings/snippets/<diagram-id>.md` | same | Code-level walkthrough steps (one per `### N.` part) |
| `viewer/data/code-excerpts.json` | same | Cited code (±12 lines), committed; refreshed from `bbb-source/` |
| `prompts/**/*.md` | same | The Prompts pages: `prompts/index.json` and one `prompts/<session>.json` per session, written to the git-ignored `viewer/public/prompts/` and copied into `dist/prompts/` (fetched at runtime, so they need a web server, not `file://`) |
| `.claude/skills/*/SKILL.md` | same | The Skills pages (each skill shown verbatim, grouped by name prefix) |
| `viewer/scripts/lib/variants.ts` | `make render`, `build-data.ts` | Derived renderings, e.g. the Communication view without arrow labels (`view-system-pubsub--plain`, shown by default; the labeled `.puml` stays the only source) |

## 1. Add or change a diagram in the manifest

Every `.puml` under `diagrams/` (except `style.iuml`) needs exactly one entry in `diagrams/viewer.json`, or the build fails.

- **Pattern diagram** (`level: "design"`): `id` (file name without `.puml`), `puml`, `pattern` (one of `patterns`), `central` (the class as written in the findings row), `module` (a declared module id), `role` (`presented` | `finding` | `rejected`; at most one `presented` per pattern, matching `Presented = yes`), `findings` (`findings/<pattern>.md`), `snippet` (only if `findings/snippets/<id>.md` exists), `description` (first sentence of its line in the log's Diagram Index).
- **Architecture views** (`level: "architecture"`): one entry per tab, `tab` one of `deployment` (optional), `communication`, `code-layers`; the `subsystems` tab (first and default) has no diagram (it is built from the communication view's `subsystems`). `tab: "scenario"` marks a traced runtime flow (sequence diagram): it has no tab, it is listed under "Sequence diagram use cases" in the Communication side panel and opens in that tab (`?scenario=<id>`); any number are allowed. Optional `findings` (`file.md` or `file.md#section-slug`; its first "Verdict" heading is shown in the side panel and must exist), `snippet` and `skill` (a `.claude/skills/` name, linked as "Skill"). The `communication` view lists `subsystems` (`alias`, its code `modules`, the Code-layers `focus` aliases) and `connectionKinds` (every arrow label of the diagram must belong to exactly one kind); the `code-layers` view lists `hotspots` (source-root alias → module).
- A new top-level directory with findings becomes a `modules` entry (`id`, `label`, `languages` ordered by share of code, `coreJvm`), and must be linked from a subsystem or a Code-layers hotspot, or the reachability eval fails.

## 2. Refresh the code excerpts (only when citations changed)

New or changed `path:line` citations in a `.puml`, a findings row of a diagrammed finding, or a snippet heading need excerpts. With `bbb-source/` present at the pinned commit:

```
make viewer-excerpts
```

It refuses a `bbb-source/` at another commit, fails on a line past the end of its file (a stale citation: fix the finding, not the viewer), resolves relative or bare paths by unique suffix, and keeps the cache under 800 KB. Without `bbb-source/` skip this step: the build still works and shows the snippet's own code for uncached steps (R-8.8), with a warning per missing range.

## 3. Build and read the errors

```
make viewer
```

It installs dependencies if needed, re-renders only when an SVG is stale (rendering on another machine shifts coordinates, so it is not done unconditionally), then runs the data generator, `tsc`, `vite build` and the output check (`index.html` under 3 MB plus `prompts/*.json`). Errors and what to do:

| Message starts with | Meaning | Fix |
|---|---|---|
| `<id>: SVG is out of date` | `.puml` changed after rendering | `make render` (or let `make viewer` do it) |
| `view-system-pubsub--plain: SVG is out of date` | the communication `.puml` changed | `make render` (it also renders the variants), or `cd viewer && npx tsx scripts/render-variants.ts` |
| `manifest: <id>: no "Verdict" heading` / `skill … not found` | an architecture entry points at a missing section or skill | fix the anchor or the skill name |
| `manifest: <file> has no entry` / `has N entries` | coverage rule R-1.3 | add or dedupe the entry |
| `… subsystem alias / focus alias / hotspot … not found in the SVG` | alias renamed in the `.puml` | update the manifest alias |
| `arrow label "…" belongs to no connection kind` | a new label in the communication view | add it to a `connectionKinds` entry |
| `role presented but its row has Presented = no` (and similar) | manifest and findings disagree | fix whichever is wrong; the findings file wins |
| `reachability: …` | a module or diagram cannot be reached from the Architecture level | link its module from a subsystem or a Code-layers hotspot |
| `warning: … rows match central class …` / `no row for …` | row lookup is ambiguous or missing | add the diagram link to the row's Diagram cell |

`cd viewer && npm run check` validates without writing (the skill's check: it must pass, reachability included). `npm test` runs the parser tests on the real files.

## 4. Commit and publish

Commit `diagrams/viewer.json`, `viewer/data/code-excerpts.json` (if refreshed) and `viewer/dist/index.html` together. `index.html` is marked binary: on a merge conflict take either side, run `make viewer`, commit the result (two machines build identical bytes from the same inputs). Its footer shows the content commit, the last commit touching an input, so a rebuild without input changes leaves it unchanged.

Pushing a commit that changes `viewer/dist/` to the Cloudflare production branch redeploys the public site (design §14); the repository is private but the site is public (Q-6), so it must show only what the viewer already shows.
