# Diagram Viewer — Requirements

Status: draft, 2026-12-08; revised the same day (user decisions: stack React + Tailwind + Radix, C-10; Q-1 answered); revised again 2026-12-08 (user decisions: code stays in `viewer/`, publish on Cloudflare Pages, deterministic build accepted on condition the result resembles the reference skill — R-18, R-19); refined 2026-12-08 (user decisions Q-6–Q-9: public site, committed build output, live walk-through in the second half of the class, English UI); revised 2026-12-09 (user decisions Q-10–Q-13: System and Architecture merged into one Architecture level with Communication and Code layers tabs, four levels, last level renamed Code, BBB palette with a page topbar); revised again 2026-12-09 (user requests: in-app code viewer instead of a GitHub tab, R-22; language icons, R-23); revised again 2026-12-09 (user decision Q-16: three levels Architecture → Design → Code, the Module level folded into the Design index; Q-17: level icons instead of numbers; Q-19: the Code level is a code browser with walkthrough steps, replacing the code dialog). Companion: [design.md](design.md).
Origin: final-week plan, section "Diagram viewer" ([plans/2026-12-05-final-week.md](../../../plans/2026-12-05-final-week.md)), and the decisions taken in session `2026-12-05_10-51_final-week-plan` (inputs 03, 05, 06).

## 1. Purpose

A static, interactive page for browsing the PlantUML diagrams of this study **by level of abstraction**. A reader starts at the whole system, drills down through the architecture and the modules to a pattern's class diagram, and ends at the code evidence behind it. The level a diagram sits on tells the reader its purpose: architecture views are high, design-pattern diagrams are low.

Primary use: the class presentation on Thu 2026-12-10. The first half of the talk uses slides; the **second half is a live walk-through in the viewer**, projected and driven by one presenter (user decision 2026-12-08, Q-8). The viewer must therefore be rehearsable and readable from the back of the room before Thursday; anything not needed for that walk-through can wait. Secondary use: the authors and the professor browsing the results afterwards at the public URL (R-18).

## 2. Scope

In scope:
- Showing the existing rendered diagrams (`diagrams/rendered/*.svg`) on a three-level ladder (Architecture, Design, Code; §4).
- Interactive communication view on the Architecture level: channel tracing, subsystem panel, connection-kind filter (R-20), and a Code layers tab (R-21).
- A Design index grouped by code module or by pattern, and code pages, generated from `findings/` and `findings/snippets/`.
- Navigation between levels: ladder, drill-down from diagram elements, breadcrumb, deep links.
- Pan and zoom of diagrams.
- A build step and a manifest (`diagrams/viewer.json`) that defines which diagram sits on which level and what each clickable element leads to.
- A project skill `build-diagram-viewer` that keeps the manifest in step with `diagrams/` and runs the build.
- Publishing the built viewer on Cloudflare Pages (R-18).
- A look based on the BigBlueButton project's colours and logo, with a page topbar (R-19).

Out of scope:
- Converting PlantUML to Mermaid or any other notation (decided 2026-12-05: loses `style.iuml`/`strictuml`, creates a second source that can drift from the audited `.puml`).
- Hyperlinks inside `.puml` files (`[[url]]`): diagrams stay pure UML.
- Editing diagrams or findings from the viewer.
- Dark mode (user decision 2026-12-05: light only; dark only if time allows, see R-17).
- C4 or other modelling tools (Structurizr, LikeC4, C4Drill): they need their own model format.
- Producing, interpreting or summarizing SonarGraph results (CLAUDE.md, SonarGraph section).
- New module-level `.puml` diagrams (user decision 2026-12-05: generated module groups for now; may migrate later, see R-6.6).

## 3. Glossary

| Term | Meaning |
|---|---|
| Level | One of the three levels of §4. Every view belongs to exactly one level. Shown by name and a level icon (R-2.3); there are no numbers or "L" codes in the UI, so nothing clashes with the layer frames L1–L5 inside the Code layers diagram. |
| Layer ladder | The vertical, always-visible control listing the five levels. |
| View | What the main pane shows: an Architecture tab (Communication or Code layers), the Design index (by module or by pattern), a pattern diagram (Design) or a code page (Code). |
| Subsystem | A running process or deployable shown on the Communication tab (e.g. `bbb-web`, `akka-apps`, `html5 client`). Its code may span several modules. |
| Channel | A Redis pub/sub channel, Redis key or Redis list drawn inside the Redis node of the Communication diagram. |
| Connection kind | A group of arrow labels of the Communication diagram (e.g. Redis pub/sub = `publishes`, `subscribes`), defined in the manifest (R-20.3). |
| Hotspot | A diagram element that leads to a view on another level (drill-down). |
| Manifest | `diagrams/viewer.json`: levels, modules, diagrams and hotspots. The only file that links levels. |
| Module | A code module: a top-level directory of the BigBlueButton repository that holds analysed code (e.g. `akka-bbb-apps`, `bigbluebutton-html5`). Finer than a subsystem's runtime view, coarser than a Code layers source root. The UI says "code module" where the difference matters (Q-12). |
| Evidence comment | A `' evidence: path:line` comment directly above an element in a `.puml` file. |
| Presenter | The person driving the viewer during the class. |

## 4. Level model

| # | Id | Name | Contents | Source |
|---|---|---|---|---|
| 1 | `architecture` | Architecture | Tab **Communication** (default): running subsystems and how they communicate. Tab **Code layers**: layers of the Core-JVM source roots | `diagrams/architecture/view-system-pubsub.puml`, `diagrams/architecture/view-module-layers.puml` |
| 2 | `design` | Design | **Index**: the design patterns found, grouped by code module (default) or by pattern, with counts and rejected candidates. **Diagram**: one pattern class diagram, presented or rejected | `diagrams/design-patterns/*.puml`, generated module groups from the manifest and `findings/*.md` |
| 3 | `code` | Code | Code browser: the pattern's participants as walkthrough steps in request order, each with its real code; finding row and SonarGraph section in drawers; diagram preview always visible | `findings/snippets/*.md`, `findings/<pattern>.md` |

Why one Architecture level (user decision 2026-12-09, Q-10): the two architecture diagrams are not two zoom steps of one picture. Communication is a runtime view of the whole system (13 components; answers "is it publish-subscribe?"); Code layers is a static view of the Core-JVM source roots only (answers "is it layered?"). As separate levels, most paths skipped the second one and its numbering clashed with the diagram's own layer frames L1–L5. As two tabs of one level they are two views of the same subsystems, and the selection carries over (R-21).

Why no Module level (user decision 2026-12-09, Q-16): a module is a way to *find* design patterns, not a level of abstraction of its own. Architecture, design and code are the three traditional levels (system structure, class-level design, implementation); the module card becomes the Design index's default grouping, so nothing it showed is lost, and the Architecture level links straight into Design filtered to a module.

## 5. Constraints

| ID | Constraint |
|---|---|
| C-1 | The `.puml` files are not modified for the viewer. `lint_puml.py` and `check_citations.py` keep working unchanged. |
| C-2 | Diagrams are shown from the SVGs PlantUML rendered, without changing their notation, colours or text. Overlays (highlight, badge) are drawn on top and never alter the SVG content. |
| C-3 | The built viewer works from any static host with no request outside its own site: no CDN, no remotely loaded fonts (fonts are bundled, R-19.2). Amended 2026-12-10 (user decision): the viewer is a regular static site, so opening it from `file://` is no longer required. Everything except the prompt history still works from `file://`; the prompt history needs a web server (`npm run preview`, or the published site). |
| C-4 | The viewer has its own Node toolchain under `viewer/` (npm, lockfile committed, `npm ci` reproducible). Dependencies are limited to the C-10 stack, its build tooling, the Markdown renderer, the two bundled fonts, the code highlighter `prismjs` (R-22) and the build-time icon set `simple-icons` (R-23) named in the design; adding another runtime dependency needs a design change. No build-time AI. The rest of the repository keeps its Python + Java tooling. |
| C-5 | Nothing is written inside `bbb-source/`. The viewer reads `bbb-source/` only in one optional build step, `npm run excerpts`, which refreshes the committed code-excerpt cache (R-22.4) and only from a checkout at the pinned commit. The normal build and the page never read it. |
| C-6 | The build must succeed when `bbb-source/` is absent (it is git-ignored and missing in fresh worktrees). |
| C-7 | Text from `findings/` and `findings/snippets/` is shown verbatim; the viewer never rewrites, summarizes or re-scores a finding, and never states a SonarGraph result that is not written in the repository. |
| C-8 | Light theme only for the first release. |
| C-9 | The first release must be buildable in one working session (deadline: before the class on Thu 2026-12-10). Priorities in §6 reflect that. |
| C-11 | All UI text written by the viewer (header, level names and purposes, buttons, messages, tooltips) is in **English** (user decision 2026-12-08, Q-9). Diagrams and findings are shown verbatim (C-7) and are English already. |
| C-10 | The front-end is built with **React**, **Tailwind CSS** and **Radix UI** primitives (user decision, 2026-12-08). Interactive widgets (dialogs, tooltips, collapsibles, scroll areas, toggles) use Radix rather than hand-made equivalents; styling uses Tailwind utilities and theme tokens, not separate CSS files per component. |

## 6. Functional requirements

Priority: **M** must (first release), **S** should (first release if time allows), **C** could (later).
Acceptance criteria use EARS (WHEN / WHILE / IF … THE viewer SHALL …).

### R-1 Level model — M
*As a reader, I want every diagram placed on a level, so that I know its purpose before reading it.*
1. THE viewer SHALL assign every view to exactly one of the three levels.
2. THE viewer SHALL show, on every view, the level's name and a one-line purpose (from the manifest).
3. THE build SHALL fail IF a `.puml` under `diagrams/` (excluding `style.iuml`) has no manifest entry, or has more than one.

### R-2 Layer ladder — M
*As the presenter, I want the five levels always visible, so that the audience sees where we are in the hierarchy.*
1. THE viewer SHALL show the layer ladder on every view, ordered Architecture at the top to Code at the bottom.
2. THE ladder SHALL highlight the current level and mark the levels on the current path (the ones in the breadcrumb).
3. Each rung SHALL show the level's icon, name and the number of views on that level. Icons (Q-17): Architecture = connected nodes (subsystems and their links), Design = two linked class boxes (a class diagram), Code = `</>`. They are inline stroke SVGs drawn for the viewer, not numbers.
4. WHEN a rung is clicked, THE viewer SHALL open that level: Architecture opens its last-used tab (Communication by default); Design opens the Design index with its last grouping (by module by default); Code opens the code page of the current Design diagram, or is disabled IF no Design diagram is on the current path.
5. Every path passes through all three levels in order; no rung is ever skipped. (Replaces the skipped-rung rule of the five-level model.)

### R-3 Drill-down — M
*As the presenter, I want to click an element to go one level down, so that the talk follows the hierarchy.*
1. WHEN a module link is chosen on the Architecture level (a source root on the Code layers tab, or a module listed in the subsystem panel, R-20.2), THE viewer SHALL open the Design index grouped by module and filtered to that module.
2. WHEN a pattern entry in the Design index is clicked, THE viewer SHALL open its Design diagram.
3. WHEN "Code" is chosen on a Design diagram, THE viewer SHALL open its code page.
4. THE viewer SHALL mark every hotspot: a drill badge next to the element and a highlight on hover and on keyboard focus.
5. Elements that are not hotspots SHALL show no badge and no pointer cursor.
6. IF a manifest hotspot cannot be located in its SVG, THEN THE build SHALL fail and name the diagram and the alias.

### R-4 Going up and back — M
*As a reader, I want to go back up the way I came.*
1. THE viewer SHALL show a breadcrumb of the current path, e.g. `Architecture › Design › bbb-common-web › Strategy: RecordingService › Code` (the module segment appears when the Design index was filtered to it). Each segment SHALL be clickable.
2. WHEN Backspace or `Alt+↑` is pressed, THE viewer SHALL go one level up the current path.
3. THE browser's Back and Forward buttons SHALL move through the views visited.

### R-5 Pan and zoom — M
*As the presenter, I want to zoom into a large diagram, so that the room can read it.*
1. WHEN a diagram opens, THE viewer SHALL fit it to the pane.
2. THE viewer SHALL zoom with the mouse wheel / trackpad pinch centred on the pointer, and with `+` / `-`; pan by dragging and with the arrow keys; `0` fits, `1` shows 100 %.
3. Zoom SHALL stay sharp at every scale (vector SVG, no bitmap scaling).
4. A drag that moves less than 4 px SHALL count as a click (so hotspots stay clickable while panning is enabled).
5. Zoom range SHALL be at least 10 %–800 %.

### R-6 Design index (level 2, Design) — M
*As a reader, I want to see which design patterns were found where, so that I see what each module contributes and what each pattern search produced.*
1. THE Design index SHALL offer two groupings as tabs: **By module** (default) and **By pattern**; the grouping and an optional module filter are part of the URL (R-9).
2. By module: one group per manifest module, listing its Design diagrams grouped by pattern, each marked `finding` or `rejected` (the presented example carries no badge, Q-20), with its central class and its language chips (R-23). With a module filter, that module's group is shown in full and the other modules as compact cards beside it.
3. Each group SHALL show, per pattern, the count of finding rows located in that module by confidence (`confirmed` / `probable` / `hypothesis`) and the count of rejected candidates, read from `findings/<pattern>.md`. *(S: first release may show diagrams only.)*
4. Finding rows without a diagram SHALL appear as non-clickable lines (central class + confidence), folded under one count line per pattern (e.g. "12 more rows without diagram"), closed by default (Singleton alone has ~28 finding rows, most in `bigbluebutton-html5`). *(S)*
5. Unfiltered, every module appears, including modules with no analysed pattern, marked "no pattern findings".
6. By pattern: one group per pattern, presented first, rejected last, each entry naming its module (R-7.4).
7. The module groups SHALL be replaceable by module `.puml` diagrams later without changing the Architecture links (they target a module id). *(C)*

### R-7 Pattern diagram view (level 2, Design) — M
*As a reader, I want the pattern diagram with its status, so that I know whether it is the presented example or a rejected candidate.*
1. THE view SHALL show the diagram's pattern, central class, status (`presented` / `finding` / `rejected`), confidence, and the one-line description from the manifest.
2. THE view SHALL offer "Code" (→ level 3) and a link to the findings file.
3. WHEN an element is clicked, THE viewer SHALL show in a side panel the element's evidence comments, with header abbreviations expanded to full paths. *(S)*
4. THE Design index's By pattern grouping SHALL list diagrams presented first, rejected last.

### R-8 Code page (level 3, Code) — M
*Named Code, not Evidence (user decision 2026-12-09, Q-11): the page is where the reader sees the code. "Evidence comment" keeps its meaning (a `' evidence:` line in a `.puml`).*
*Layout decided 2026-12-09 (Q-19): alternative A "code browser" with the walkthrough step cards of alternative B, simplified, no right-hand panel; see the reference design canvas, board "3 · Code".*
*As a reader, I want to walk through the code behind a diagram one participant at a time, so that I can check the claim.*
1. **Steps.** THE page SHALL turn each part of the snippet `findings/snippets/<diagram-id>.md` into one step, in the snippet's order (the request-flow order CLAUDE.md prescribes). A step's title is the text of the part's description before its first colon, its description the rest (e.g. "Context" / "delegates through the interface and never names a concrete strategy (1 of 17 delegating lines)"), its citation the part heading's `path:line` list; all verbatim (C-7).
2. **Step list.** A vertical list of step cards on the left (number, title, file name and lines); the current step is a solid blue card. Clicking a card, `←` / `→`, and the Prev / Next buttons under the code move between steps; the step is part of the URL (R-9).
3. **Code view.** To the right, one GitHub-style file view for the current step: "Step N of M", title and description above; file header with language chip (R-23), path, cited lines and "GitHub ↗"; the real file excerpt with line numbers, syntax colours and the cited lines highlighted (R-22); "⇡ / ⇣" bars to show more context; a gap bar ("lines X–Y hidden · expand") between non-adjacent cited ranges of one file.
4. **Diagram preview.** A small thumbnail of the Design diagram SHALL stay visible at the top right of the page, with the current step's class outlined, and SHALL open the Design diagram when clicked.
5. **Finding row and Presented Example.** The diagram's finding row (or rejected-candidate row) from `findings/<pattern>.md` SHALL be in a closed drawer under the code, as a field list; WHERE the diagram is its pattern's presented example, a second closed drawer SHALL hold the "Presented Example" section (SonarGraph checklist and outcome) verbatim. Status chips (pattern, role, confidence) sit under the page title. *(Presented Example drawer: S.)*
6. **Other evidence.** Citations of the diagram that belong to no step (evidence comments, finding-row Evidence cell) SHALL be listed as one extra last step, "Other evidence", whose list items open the same code view.
7. IF a diagram has no snippet, THEN the page SHALL show only the "Other evidence" step, the drawers, and the message "No snippet yet." (since 2026-12-09 every finding row has a snippet).
8. Until the excerpt cache exists (R-22.4), or for a step whose excerpt is missing, the code view SHALL show the snippet part's own fenced code block verbatim instead; the MVP uses this.

### R-9 Deep links — M
*As the presenter, I want a URL per view, so that I can prepare tabs or slides that jump straight to a view.*
1. THE URL hash SHALL identify the view and path (§design 6), and reloading SHALL restore it.
2. WHEN the hash names an unknown view, THE viewer SHALL open the Architecture level (Communication tab) and show a non-blocking message.

### R-10 Find — S
*As a reader, I want to jump to a class or pattern by name.*
1. WHEN `/` is pressed, THE viewer SHALL open a search box matching diagram ids, central classes, pattern names and module names.
2. Selecting a result SHALL open that view with the full path in the breadcrumb.

### R-11 Keyboard — M
1. Every action SHALL be reachable from the keyboard; `?` SHALL show the shortcut list (in a dialog).
2. Shortcuts SHALL be ignored while typing in the search box.

### R-12 Presentation mode — M (12.1, 12.2, 12.4) / S (12.3)
*As the presenter, I want to switch from the slides to the viewer and walk the levels full-screen (second half of the class, Q-8).*
1. WHEN `F` is pressed, THE viewer SHALL go fullscreen (Fullscreen API) and hide everything but the ladder, the breadcrumb and the main pane. Dialogs and tooltips SHALL stay visible in fullscreen.
2. All text outside the diagrams SHALL be legible on a 1280×720 projector: base font ≥ 16 px, ladder labels ≥ 14 px.
3. WHEN `L` is pressed, THE ladder SHALL collapse to level codes only.
4. THE walk-through script (§8, demo paths) SHALL be rehearsed once in presentation mode at 1280×720 before the class, on the published URL and on the committed file.

### R-13 Manifest — M
*As a maintainer, I want one file that places diagrams on levels, so that diagrams stay pure UML.*
1. THE manifest SHALL be `diagrams/viewer.json`, the only source of level, module and hotspot data.
2. THE build SHALL validate it (§design 5.3) and fail with one line per problem.
3. Every diagram and every module SHALL be reachable from the Architecture level by subsystem panels, Code layers links, cards and index pages. THE build SHALL check this (eval) and fail otherwise.

### R-14 Build — M
1. `make viewer` SHALL re-render stale SVGs (as `make render` does), run `npm ci` if `viewer/node_modules` is missing, generate the viewer data, and run the production build, writing `viewer/dist/index.html`.
2. The output SHALL be `index.html` with the app, its SVGs and data inline (under 3 MB, a load-time budget), plus `prompts/index.json` and one `prompts/<session>.json` per session of `prompts/`, generated from the `.md` files at build time and fetched on demand (C-3 as amended 2026-12-10). The `.md` files stay the only source; nothing derived from them is committed except the build output.
3. Two builds from the same inputs SHALL produce byte-identical output (no build timestamp), so rebuilding without input changes leaves `viewer/dist/index.html` unchanged in git.
4. THE viewer SHALL show in its footer the **content commit**: short hash and date of the last commit that changed any viewer input (manifest, `.puml`, rendered SVGs, findings, snippets, `viewer/` sources), followed by "+ local changes" IF inputs had uncommitted changes at build time. (HEAD cannot be shown: the output is committed after it is built, Q-7.)
5. IF any `.svg` is missing or out of date with its `.puml`, THEN THE build SHALL fail. Freshness SHALL be decided from file contents (the source PlantUML embeds in every SVG, design §8.1), not from modification times, which a fresh clone resets.

### R-15 Skill — S
1. A project skill `.claude/skills/build-diagram-viewer/SKILL.md`, created with `anthropic-skills:skill-creator`, SHALL describe how to add a new diagram to the manifest (level, module, pattern, status, hotspots), run `make viewer`, and read build errors.
2. The skill SHALL include the reachability eval of R-13.3 as its check.

### R-16 Accessibility — S
1. Hotspots and controls SHALL be focusable, with a visible focus ring and an accessible name (`aria-label`: element label + target).
2. View changes SHALL be announced through an `aria-live` region.
3. WHEN `prefers-reduced-motion` is set, THE viewer SHALL not animate transitions.

### R-18 Publishing on Cloudflare Pages — M (after the MVP checkpoint)
*As the presenter, I want the viewer at a public URL, so that the class and the professor can open it without the repository.*
1. THE built `viewer/dist/index.html` SHALL be served by Cloudflare Pages at a stable `*.pages.dev` URL (user decision, 2026-12-08).
2. Cloudflare SHALL serve the committed build output; it SHALL NOT need Java, PlantUML or `bbb-source/` (design §14).
3. WHEN a commit that changes `viewer/dist/` is pushed to the production branch, THE site SHALL update without a manual step.
4. Deep links (R-9) SHALL work on the published URL without server-side rewrite rules (hash routing).
5. THE footer's content commit (R-14.4) SHALL let a viewer of the site tell which state of the analysis it shows.
6. THE published page SHALL contain only what the viewer already shows (diagrams, findings rows, snippets, Presented Example sections); nothing from `prompts/`, `plans/`, `sonargraph/` screenshots or `bbb-source/` is uploaded.
7. THE site is public (`*.pages.dev`, no access control) while the GitHub repository is private: publishing makes the shown content public. Accepted by the user 2026-12-08 (Q-6).

### R-19 Look: BigBlueButton palette and page topbar — M
*Revised 2026-12-09 (user decision Q-13): "use bbb project blue, no gradient" and "an impactful layout with a page topbar … include bbb project logo". Replaces the 2026-12-08 similarity to konraddzbik/architecture-diagram-skill.* Reference: the design canvas "Diagram viewer pages" (claude.ai artifact, 2026-12-09).
1. Colours: BBB logo navy `#283274` (topbar, titles, Code layers focus), html5 client primary blue `#0F70D7` (current rung, level badge, hotspots, highlights, primary buttons), darker blue `#0B5CB5` for links and small blue text (contrast ≥ 4.5:1 on white). Neutrals: page `#f4f6fa`, cards `#ffffff`, borders `#dfe3ec`, text `#0f1419`, muted `#555f70`.
2. **No gradients** anywhere in the UI (backgrounds, text, cards, rungs). The BBB logo keeps its own artwork.
3. Layout: a full-width navy **topbar** with the BBB logo, "BigBlueButton" and "Reverse-engineered UML", and Find / Present / Keys buttons on the right; under it a white **level band** with the level's icon in a blue badge, the level name as `h1`, its purpose, and the breadcrumb; then ladder, main pane and side panel.
4. Typefaces Space Grotesk (text) and JetBrains Mono (labels, code), bundled (C-3).
5. The BBB logo is `docs/static/img/logo.svg` of the pinned BigBlueButton commit (LGPL repository), copied into `viewer/` at build time with its `<style>` block inlined as attributes. The look never restyles the UML diagrams (C-2).

### R-20 Communication tab — M (20.1, 20.2) / S (20.3)
*As the presenter, I want to show how the subsystems talk by clicking through the diagram, so that the room sees the pub/sub hub and the paths that bypass it.*
1. WHEN a channel (an element inside the Redis node) is selected, THE viewer SHALL highlight it, every element joined to it by an arrow and those arrows, and fade the rest; the side panel SHALL list its publishers / writers and subscribers / readers, grouped by arrow label. Example: `to-akka-apps-redis-channel` → 5 publishers (`bbb-web`, `graphql-middleware`, `graphql-actions`, `shared-notes-server`, `export-annotations`), 1 subscriber (`akka-apps`).
2. WHEN a subsystem is selected, THE viewer SHALL highlight it and its arrows the same way; the side panel SHALL list, per arrow label, the elements it reaches and is reached from, and its **code modules** as links to their cards (from the manifest; e.g. `bbb-web` → `bigbluebutton-web`, `bbb-common-web`, `bbb-common-message`). External software (`<<external>>`, Redis, PostgreSQL) is selectable but has no module links.
3. THE tab SHALL offer one filter chip per connection kind; WHEN a chip is on, THE viewer SHALL highlight every arrow whose label belongs to that kind. Kinds and their labels are defined in the manifest; THE build SHALL fail IF an arrow label of the diagram belongs to no kind. First set: Redis pub/sub (`publishes`, `subscribes`) · Redis keys and job list (`writes`, `reads`, `RPUSH`, `BLPOP`) · Shared database (`SQL writes`, `SQL reads`) · GraphQL (`GraphQL WebSocket`, `HTTP action`) · HTTP (`HTTP`, `HTTP auth hook`, `HTTP upload`, `HTTP userInfo`) · File (`JSON file`) · FreeSWITCH ESL (`ESL TCP`).
4. Highlights are overlays; the SVG is never restyled (C-2). Esc or a click on empty space clears the selection.
5. Everything the panel lists comes from the diagram's arrows and the manifest; the viewer adds no claim about communication (C-7).

### R-21 Code layers tab — M
*As a reader, I want to switch from how subsystems talk to how their code is layered without losing my place.*
1. THE Architecture level SHALL show two tabs, Communication and Code layers, as a Radix `Tabs` control; the active tab is part of the URL (R-9).
2. WHEN a subsystem with Core-JVM modules is selected and the user switches to Code layers, THE viewer SHALL highlight that subsystem's source roots (manifest `focus`, e.g. `bbb-web` → 8 roots). WHEN the selected subsystem has none, THE tab SHALL show the diagram with the message "Code layers cover Core-JVM only".
3. WHEN a source root is clicked, THE viewer SHALL open the Design index filtered to its module (R-3.1).

### R-22 In-app code view — M (after the MVP checkpoint)
*As the presenter, I want cited code shown inside the viewer, like a GitHub file view, so that the room stays on the page instead of a new tab (user request 2026-12-09). Revised 2026-12-09 (Q-19): the code is shown on the Code level only, not in a dialog over Design.*
1. WHEN a `path:line` citation is clicked anywhere in the viewer (Design side panel, subsystem panel, finding row), THE viewer SHALL navigate to the Code level of the diagram concerned, at the step whose citation contains that line, or at "Other evidence" with that citation open (R-8.6). The Design level never shows code.
2. The code view (R-8.3) SHALL show line numbers, syntax highlighting in GitHub-light colours, the cited lines highlighted and scrolled into view, the file path, the language (R-23), and "GitHub ↗" linking to the pinned commit (`4c3a477fe3e34a7da6854c491be2c8d02e83c083`) in a new tab.
3. The excerpt SHALL be the cited lines plus 12 lines of context on each side (merged when citations of one file overlap), shown verbatim (C-7); the ⇡ / ⇣ bars reveal up to the excerpt's edge; GitHub is one click away for the rest.
4. Excerpts SHALL be bundled into the file (C-3, offline). They live in a committed cache `viewer/data/code-excerpts.json`, generated by `npm run excerpts` from `bbb-source/` at the pinned commit (C-5). THE normal build SHALL read only the cache (C-6); a citation missing from the cache falls back to the snippet's code (R-8.8) or to "Excerpt not cached — GitHub ↗", and produces a build warning naming it.
5. `npm run excerpts` SHALL fail IF `bbb-source/` is not at the pinned commit, or IF a cited line is past the end of its file (this also catches stale citations).
6. THE excerpt cache SHALL stay under 800 KB; the build prints its size.

### R-23 Language chips — S
*As a reader, I want to see at a glance which language a module or file is written in (user request 2026-12-09).*
1. Wherever the viewer names a programming language (Design index module groups and compact cards, code viewer header, snippet parts on the Code page), THE viewer SHALL show a **language chip**: the language's brand icon plus its name in JetBrains Mono 600, in a rounded bordered chip.
2. Icons come from `simple-icons` (CC0-1.0), inlined as SVG paths at build time (no icon font, no network, C-3). First set: Java (OpenJDK mark), Scala, Groovy, TypeScript, JavaScript, Ruby, Go, Hasura. A language with no icon (e.g. XML, YAML) gets a text-only chip.
3. Each module declares its `languages` in the manifest, ordered by share of analysed code (e.g. `bbb-common-web`: Java, Scala; `bigbluebutton-html5`: TypeScript, JavaScript; `record-and-playback`: Ruby, JavaScript). A file's language is derived from its extension.
4. Chips are text + icon, never icon alone; the icon is `aria-hidden`. Icons keep their brand colour; JavaScript's yellow mark sits on a dark tile so it keeps ≥ 3:1 contrast.

### R-17 Dark mode — C
Only if time allows. Diagrams then sit on a white "paper" card; their SVG is never recoloured (C-2).

## 7. Non-functional requirements

| ID | Requirement |
|---|---|
| N-1 | Performance: first view interactive in < 1 s on a laptop for the current 19 diagrams (~390 KB of SVG); view change < 100 ms. |
| N-2 | Browsers: current Chrome, Edge and Firefox, desktop. Touch and mobile are not targeted. |
| N-3 | Maintainability: TypeScript (strict) for both the data generator and the app, sharing one set of types for the manifest and the generated data; `tsc --noEmit` passes. |
| N-4 | Licensing: any code or CSS borrowed from konraddzbik/architecture-diagram-skill (MIT) keeps its copyright notice in a comment; the BBB logo is credited to the BigBlueButton project in the footer (R-19.5). |
| N-5 | Robustness: a malformed findings table or snippet degrades only its own card or page (shown as "could not be parsed: <file>") and is also reported as a build warning. |

## 8. Acceptance (release checklist)

- [ ] `make viewer` succeeds on a clean clone without `bbb-source/` (network needed only for the first `npm ci`), and a second run leaves `viewer/dist/index.html` byte-identical (R-14.3).
- [ ] Every `.puml` under `diagrams/` is in the manifest once and reachable from the Architecture level (build eval passes).
- [ ] Communication demo works with mouse only and with keyboard only: Architecture › Communication → select channel `to-akka-apps-redis-channel` (5 publishers, 1 subscriber highlighted) → filter \"Shared database\" (the channel selection clears; 2 SQL arrows highlighted) → select subsystem `bbb-web` → switch to Code layers (its 8 source roots stay highlighted) → click `bbb-common-web/src/main/java` → Design index filtered to `bbb-common-web` → `Strategy: RecordingService` → Code → Backspace ×3 back to Architecture.
- [ ] A non-JVM path works: Architecture › Communication → select `html5 client` → panel link `bigbluebutton-html5` (Design index filtered) → `Observer: ObservableStorage` → Code. On the Code layers tab, a non-JVM selection shows "Code layers cover Core-JVM only".
- [ ] Opening `viewer/dist/index.html` from disk with the network disabled shows no errors in the console.
- [ ] Every diagram's SVG is byte-identical to `diagrams/rendered/<id>.svg` apart from added attributes (C-2).
- [ ] Second-half walk-through rehearsed in presentation mode (`F`) at 1280×720; the ladder and breadcrumb are readable from the back of the room (manual check, R-12).
- [ ] The viewer matches the reference design canvas (R-19): BBB navy topbar with logo, level band, blue accents, no gradients (manual check).
- [ ] The Cloudflare Pages URL serves the latest committed `viewer/dist/index.html`: its footer shows the same content commit as the local build; a deep link such as `#/design/strategy-RecordingService` opens directly (R-18).

## 9. Open questions

| # | Question | Default if not answered |
|---|---|---|
| Q-1 | Should L0 components that map to several modules (bbb-web, akka-apps) open L1 or a chooser? | Decided 2026-12-08 (user): open L1 with those modules' packages highlighted. **Superseded 2026-12-09 by Q-10**: the selection now carries over to the Code layers tab (R-21.2). |
| Q-2 | Should the viewer be published, and where? | **Decided 2026-12-08 (user): Cloudflare Pages** (R-18). Was: commit only; publishing is the user's call. |
| Q-3 | Where should finding rows whose module cannot be determined go in the Design index? | An "Unassigned" module group, listed last, plus a build warning. |
| Q-4 | Where does the app code live? | **Decided 2026-12-08 (user): `viewer/`** (design §2). |
| Q-5 | May the HTML be produced by a deterministic build instead of the skill writing it? | **Decided 2026-12-08 (user): yes, provided the result resembles the reference viewer** (R-19). The reference look was replaced by the BBB look on 2026-12-09 (Q-13). |
| Q-6 | The GitHub repository is private; may the Cloudflare site be public? | **Decided 2026-12-08 (user): public is fine** (R-18.7). Rejected: Cloudflare Access; not publishing. |
| Q-7 | Build the viewer on Cloudflare (dist git-ignored) or commit `viewer/dist/index.html`? | **Decided 2026-12-08 (user): commit it, as specced.** Consequences: footer shows the content commit, not HEAD (R-14.4); no build timestamp (R-14.3); `index.html` is marked binary in git and rebuilt, never merged, on conflict (design §2). |
| Q-8 | What role does the viewer play in the class? | **Decided 2026-12-08 (user): first half slides, second half the viewer** (live walk-through). Presentation mode becomes Must (R-12). |
| Q-9 | UI language? | **Decided 2026-12-08 (user): English** (C-11). |
| Q-10 | Keep System (L0) and Architecture (L1) as separate levels? | **Decided 2026-12-09 (user): merge** into one Architecture level with Communication and Code layers tabs (§4, R-20, R-21). Four levels; no skipped rungs. |
| Q-11 | Name of the last level? | **Decided 2026-12-09 (user): Code** (was Evidence; R-8). |
| Q-12 | Name of the Module level? | Kept "Module" (2026-12-09). **Superseded by Q-16**: there is no Module level; "code module" remains the Design index's grouping. |
| Q-13 | Look? | **Decided 2026-12-09 (user): BBB palette, no gradients, page topbar with the BBB logo** (R-19); replaces the reference-viewer similarity. |
| Q-14 | Should code citations open GitHub in a new tab or inside the viewer? | **Decided 2026-12-09 (user): inside the viewer, like a GitHub popup** (R-22); GitHub stays one click away. Refined by Q-19: on the Code level, not as a dialog. |
| Q-15 | How are programming languages shown? | **Decided 2026-12-09 (user): icons and a distinct font** (R-23). Interpreted as brand icon + JetBrains Mono name in a chip. |
| Q-16 | Keep a Module level? | **Decided 2026-12-09 (user): no** — three levels Architecture → Design → Code; module cards become the Design index's "By module" grouping (R-6). |
| Q-17 | Level numbers 1–3 or icons? | **Decided 2026-12-09 (user): meaningful icons** for each level (R-2.3, R-19.3). |
| Q-18 | Where would sequence diagrams go? | **Open (proposal 2026-12-09)**: not a new level. Pattern sequence diagrams (one request through the participants, the order the snippets already follow) go on **Design** as a "Behaviour" tab beside the class diagram. System scenarios (a message across subsystems and Redis channels) go on **Architecture** as a "Scenarios" tab, which is where task 11.6 "Message tour" would live. Both need new `.puml` files and a CLAUDE.md naming rule (e.g. `sequence-<ClassName>.puml`, `scenario-<name>.puml`). |
| Q-19 | How should the Code level show code (three alternatives drawn 2026-12-09: A code browser, B walkthrough, C code cards)? | **Decided 2026-12-09 (user): A with B's walkthrough step cards**, simplified, no right panel, a diagram preview always visible; code is not shown on Design (R-8, R-22). |
| Q-20 | Show a "presented" badge on the diagram chosen for the class presentation? | **Decided 2026-12-09 (user): no** — the badge is removed everywhere; only `finding` and `rejected` are labelled. The presented diagram still sorts first and its role still drives the Presented Example drawer. |
