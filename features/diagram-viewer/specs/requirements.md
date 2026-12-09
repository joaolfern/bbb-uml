# Diagram Viewer — Requirements

Status: draft, 2026-12-08; revised the same day (user decisions: stack React + Tailwind + Radix, C-10; Q-1 answered); revised again 2026-12-08 (user decisions: code stays in `viewer/`, publish on Cloudflare Pages, deterministic build accepted on condition the result resembles the reference skill — R-18, R-19); refined 2026-12-08 (user decisions Q-6–Q-9: public site, committed build output, live walk-through in the second half of the class, English UI). Companion: [design.md](design.md).
Origin: final-week plan, section "Diagram viewer" ([plans/2026-12-05-final-week.md](../../../plans/2026-12-05-final-week.md)), and the decisions taken in session `2026-12-05_10-51_final-week-plan` (inputs 03, 05, 06).

## 1. Purpose

A static, interactive page for browsing the PlantUML diagrams of this study **by level of abstraction**. A reader starts at the whole system, drills down through the architecture and the modules to a pattern's class diagram, and ends at the code evidence behind it. The level a diagram sits on tells the reader its purpose: architecture views are high, design-pattern diagrams are low.

Primary use: the class presentation on Thu 2026-12-10. The first half of the talk uses slides; the **second half is a live walk-through in the viewer**, projected and driven by one presenter (user decision 2026-12-08, Q-8). The viewer must therefore be rehearsable and readable from the back of the room before Thursday; anything not needed for that walk-through can wait. Secondary use: the authors and the professor browsing the results afterwards at the public URL (R-18).

## 2. Scope

In scope:
- Showing the existing rendered diagrams (`diagrams/rendered/*.svg`) on a five-level ladder (L0–L4).
- Generated module cards (L2) and evidence pages (L4) built from `findings/` and `findings/snippets/`.
- Navigation between levels: ladder, drill-down from diagram elements, breadcrumb, deep links.
- Pan and zoom of diagrams.
- A build step and a manifest (`diagrams/viewer.json`) that defines which diagram sits on which level and what each clickable element leads to.
- A project skill `build-diagram-viewer` that keeps the manifest in step with `diagrams/` and runs the build.
- Publishing the built viewer on Cloudflare Pages (R-18).
- A look and layout similar to the reference viewer of konraddzbik/architecture-diagram-skill (R-19).

Out of scope:
- Converting PlantUML to Mermaid or any other notation (decided 2026-12-05: loses `style.iuml`/`strictuml`, creates a second source that can drift from the audited `.puml`).
- Hyperlinks inside `.puml` files (`[[url]]`): diagrams stay pure UML.
- Editing diagrams or findings from the viewer.
- Dark mode (user decision 2026-12-05: light only; dark only if time allows, see R-17).
- C4 or other modelling tools (Structurizr, LikeC4, C4Drill): they need their own model format.
- Producing, interpreting or summarizing SonarGraph results (CLAUDE.md, SonarGraph section).
- New module-level `.puml` diagrams for L2 (user decision 2026-12-05: generated cards for now; may migrate later, see R-6.6).

## 3. Glossary

| Term | Meaning |
|---|---|
| Level | One of L0–L4 (table in §4). Every view belongs to exactly one level. |
| Layer ladder | The vertical, always-visible control listing the five levels. |
| View | What the main pane shows: a diagram (L0, L1, L3), a module card (L2) or an evidence page (L4). |
| Hotspot | A diagram element that leads to a view on another level (drill-down). |
| Manifest | `diagrams/viewer.json`: levels, modules, diagrams and hotspots. The only file that links levels. |
| Module | A top-level directory of the BigBlueButton repository that holds analysed code (e.g. `akka-bbb-apps`, `bigbluebutton-html5`). |
| Evidence comment | A `' evidence: path:line` comment directly above an element in a `.puml` file. |
| Presenter | The person driving the viewer during the class. |

## 4. Level model

| Level | Name | Contents | Source |
|---|---|---|---|
| L0 | System | Running subsystems and the channels between them | `diagrams/architecture/view-system-pubsub.puml` |
| L1 | Architecture | Layers of the Core-JVM source roots | `diagrams/architecture/view-module-layers.puml` |
| L2 | Module | One generated card per module, listing the patterns found in it | generated from the manifest and `findings/*.md` |
| L3 | Design | Pattern class diagrams, presented and rejected | `diagrams/design-patterns/*.puml` |
| L4 | Evidence | Code snippet, findings row, SonarGraph checklist and outcome | `findings/snippets/*.md`, `findings/<pattern>.md` |

## 5. Constraints

| ID | Constraint |
|---|---|
| C-1 | The `.puml` files are not modified for the viewer. `lint_puml.py` and `check_citations.py` keep working unchanged. |
| C-2 | Diagrams are shown from the SVGs PlantUML rendered, without changing their notation, colours or text. Overlays (highlight, badge) are drawn on top and never alter the SVG content. |
| C-3 | The built viewer works offline from `file://` and from any static host: no network request at runtime, no CDN, no remotely loaded fonts (fonts are bundled into the file, R-19.2). |
| C-4 | The viewer has its own Node toolchain under `viewer/` (npm, lockfile committed, `npm ci` reproducible). Dependencies are limited to the C-10 stack, its build tooling, the Markdown renderer and the two bundled fonts named in the design; adding another runtime dependency needs a design change. No build-time AI. The rest of the repository keeps its Python + Java tooling. |
| C-5 | The viewer neither reads nor writes `bbb-source/`. Code links point to GitHub at the pinned commit (R-8.5); snippets come from `findings/snippets/`. |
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
1. THE viewer SHALL assign every view to exactly one of L0–L4.
2. THE viewer SHALL show, on every view, the level's name and a one-line purpose (from the manifest).
3. THE build SHALL fail IF a `.puml` under `diagrams/` (excluding `style.iuml`) has no manifest entry, or has more than one.

### R-2 Layer ladder — M
*As the presenter, I want the five levels always visible, so that the audience sees where we are in the hierarchy.*
1. THE viewer SHALL show the layer ladder on every view, ordered L0 at the top to L4 at the bottom.
2. THE ladder SHALL highlight the current level and mark the levels on the current path (the ones in the breadcrumb).
3. Each rung SHALL show the level code, name and the number of views on that level.
4. WHEN a rung is clicked, THE viewer SHALL open that level: L0 and L1 open their diagram; L2 opens the module index (all cards); L3 opens the diagram index (all pattern diagrams grouped by pattern); L4 opens the evidence of the current L3 diagram, or is disabled IF no L3 diagram is on the current path.
5. WHILE a level is not applicable to the current path (e.g. L1 for a module outside Core-JVM), THE ladder SHALL show that rung as skipped, not hidden.

### R-3 Drill-down — M
*As the presenter, I want to click an element to go one level down, so that the talk follows the hierarchy.*
1. WHEN a hotspot in an L0 or L1 diagram is clicked, THE viewer SHALL open the target given in the manifest (another level's view, optionally with elements to highlight).
2. WHEN a pattern entry on an L2 card is clicked, THE viewer SHALL open its L3 diagram.
3. WHEN "Evidence" is chosen on an L3 diagram, THE viewer SHALL open its L4 evidence page.
4. THE viewer SHALL mark every hotspot: a drill badge next to the element and a highlight on hover and on keyboard focus.
5. Elements that are not hotspots SHALL show no badge and no pointer cursor.
6. IF a manifest hotspot cannot be located in its SVG, THEN THE build SHALL fail and name the diagram and the alias.

### R-4 Going up and back — M
*As a reader, I want to go back up the way I came.*
1. THE viewer SHALL show a breadcrumb of the current path, e.g. `System › Architecture › bbb-common-web › Strategy: RecordingService › Evidence`. Each segment SHALL be clickable.
2. WHEN Backspace or `Alt+↑` is pressed, THE viewer SHALL go one level up the current path.
3. THE browser's Back and Forward buttons SHALL move through the views visited.

### R-5 Pan and zoom — M
*As the presenter, I want to zoom into a large diagram, so that the room can read it.*
1. WHEN a diagram opens, THE viewer SHALL fit it to the pane.
2. THE viewer SHALL zoom with the mouse wheel / trackpad pinch centred on the pointer, and with `+` / `-`; pan by dragging and with the arrow keys; `0` fits, `1` shows 100 %.
3. Zoom SHALL stay sharp at every scale (vector SVG, no bitmap scaling).
4. A drag that moves less than 4 px SHALL count as a click (so hotspots stay clickable while panning is enabled).
5. Zoom range SHALL be at least 10 %–800 %.

### R-6 Module cards (L2) — M
*As a reader, I want one card per module listing the patterns found in it, so that I see what each module contributes.*
1. THE viewer SHALL generate one card per manifest module.
2. Each card SHALL list the module's L3 diagrams grouped by pattern, each marked `presented`, `finding` or `rejected`, with its central class.
3. Each card SHALL show, per pattern, the count of finding rows located in that module by confidence (`confirmed` / `probable` / `hypothesis`) and the count of rejected candidates, read from `findings/<pattern>.md`. *(S: first release may show diagrams only.)*
4. Finding rows without a diagram SHALL appear on the card as non-clickable lines (central class + confidence), so the card does not suggest the module has fewer findings than it has. They SHALL be folded under one count line per pattern (e.g. "12 more rows without diagram"), closed by default, because some modules have many (Singleton alone has ~28 finding rows, most in `bigbluebutton-html5`) and the cards are projected. *(S)*
5. The module index (L2 without a module selected) SHALL show all cards in a grid; a module with no analysed pattern SHALL still appear, marked "no pattern findings".
6. The card generator SHALL be replaceable by a module `.puml` later without changing L0/L1 hotspots (hotspots target a module id, not a card). *(C)*

### R-7 Pattern diagram view (L3) — M
*As a reader, I want the pattern diagram with its status, so that I know whether it is the presented example or a rejected candidate.*
1. THE view SHALL show the diagram's pattern, central class, status (`presented` / `finding` / `rejected`), confidence, and the one-line description from the manifest.
2. THE view SHALL offer "Evidence" (→ L4) and a link to the findings file.
3. WHEN an element is clicked, THE viewer SHALL show in a side panel the element's evidence comments, with header abbreviations expanded to full paths. *(S)*
4. THE L3 index SHALL group diagrams by pattern, presented first, rejected last.

### R-8 Evidence page (L4) — M
*As a reader, I want the code behind a diagram, so that I can check the claim.*
1. THE page SHALL show the snippet `findings/snippets/<diagram-id>.md` rendered (headings, paragraphs, lists, tables, fenced code in monospace), verbatim (C-7).
2. THE page SHALL show the diagram's finding row (or rejected-candidate row) from `findings/<pattern>.md` as a field list.
3. WHERE the diagram is its pattern's presented example, THE page SHALL show the "Presented Example" section of `findings/<pattern>.md` (SonarGraph checklist and recorded outcome) verbatim, collapsed by default. *(S)*
4. IF a diagram has no snippet, THEN THE page SHALL say "No snippet (only presented examples and presented rejections have one)" and still show the row.
5. `path:line` citations of BigBlueButton code SHALL link to the pinned commit on GitHub (`4c3a477fe3e34a7da6854c491be2c8d02e83c083`), opening in a new tab. *(S)*
6. THE page SHALL keep a thumbnail of the L3 diagram, clickable back to it. *(C)*

### R-9 Deep links — M
*As the presenter, I want a URL per view, so that I can prepare tabs or slides that jump straight to a view.*
1. THE URL hash SHALL identify the view and path (§design 6), and reloading SHALL restore it.
2. WHEN the hash names an unknown view, THE viewer SHALL open L0 and show a non-blocking message.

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
3. Every diagram SHALL be reachable from L0 by hotspots, cards and index pages. THE build SHALL check this (eval) and fail otherwise.

### R-14 Build — M
1. `make viewer` SHALL re-render stale SVGs (as `make render` does), run `npm ci` if `viewer/node_modules` is missing, generate the viewer data, and run the production build, writing `viewer/dist/index.html`.
2. The output SHALL be one self-contained HTML file (JS, CSS, SVGs and data inline; no external chunks or assets) under 3 MB, so it opens from `file://` (C-3).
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

### R-19 Similarity to the reference viewer — M (tokens, type, layout) / S (details)
*As the user, I want the viewer to look like the architecture-diagram-skill viewer it was modelled on (decision 2026-12-08: "aim for a result with similarities").*
Reference: `skills/architecture-diagram/assets/template.html` and `css-tokens.css` of konraddzbik/architecture-diagram-skill (MIT), read 2026-12-08; similarities listed in design §9.
1. THE viewer SHALL use the reference's **light** palette (`body.light` values) as its colour tokens, and its radii and shadow tiers.
2. THE viewer SHALL use the reference's typefaces, Space Grotesk (text) and JetBrains Mono (labels, code, captions), bundled into the file (C-3).
3. THE page SHALL follow the reference's composition: header with mono "eyebrow" pill, large title with gradient accent and a muted subtitle; the layer ladder's rungs (R-2) styled like the reference's flow tabs (mono label + number badge carrying the level code), stacked vertically; a rounded canvas card with the faint 48 px grid; a sticky side panel with dashed section dividers, mono uppercase captions and chips; a keyboard-hint line with `kbd` keys.
4. Similarity SHALL NOT override the UML diagrams (C-2: no recolouring, no restyling of the SVG) or the requirements above (e.g. the layer ladder R-2 stays; the reference's flow/step player is not reproduced).
5. Code or CSS copied from the reference SHALL keep its MIT notice (N-4); tokens may be re-expressed as Tailwind `@theme` values with a comment naming the source.

### R-17 Dark mode — C
Only if time allows. Diagrams then sit on a white "paper" card; their SVG is never recoloured (C-2).

## 7. Non-functional requirements

| ID | Requirement |
|---|---|
| N-1 | Performance: first view interactive in < 1 s on a laptop for the current 19 diagrams (~390 KB of SVG); view change < 100 ms. |
| N-2 | Browsers: current Chrome, Edge and Firefox, desktop. Touch and mobile are not targeted. |
| N-3 | Maintainability: TypeScript (strict) for both the data generator and the app, sharing one set of types for the manifest and the generated data; `tsc --noEmit` passes. |
| N-4 | Licensing: any code or CSS borrowed from konraddzbik/architecture-diagram-skill (MIT) keeps its copyright notice in a comment. |
| N-5 | Robustness: a malformed findings table or snippet degrades only its own card or page (shown as "could not be parsed: <file>") and is also reported as a build warning. |

## 8. Acceptance (release checklist)

- [ ] `make viewer` succeeds on a clean clone without `bbb-source/` (network needed only for the first `npm ci`), and a second run leaves `viewer/dist/index.html` byte-identical (R-14.3).
- [ ] Every `.puml` under `diagrams/` is in the manifest once and reachable from L0 (build eval passes).
- [ ] Demo path works with mouse only and with keyboard only: L0 → click `bbb-web` → L1 → click `bbb-common-web/src/main/java` → L2 card → `Strategy: RecordingService` → L3 → Evidence → L4 → Backspace ×4 back to L0.
- [ ] A non-JVM path works: L0 → `html5 client` → L2 `bigbluebutton-html5` (L1 shown as skipped) → `Observer: ObservableStorage` → L4.
- [ ] Opening `viewer/dist/index.html` from disk with the network disabled shows no errors in the console.
- [ ] Every L3 diagram's SVG is byte-identical to `diagrams/rendered/<id>.svg` apart from added attributes (C-2).
- [ ] Second-half walk-through rehearsed in presentation mode (`F`) at 1280×720; the ladder and breadcrumb are readable from the back of the room (manual check, R-12).
- [ ] Side by side with the reference template in light mode, palette, typefaces, header, tabs, canvas card and side panel are recognisably the same family (manual check, R-19).
- [ ] The Cloudflare Pages URL serves the latest committed `viewer/dist/index.html`: its footer shows the same content commit as the local build; a deep link such as `#/L3/strategy-RecordingService` opens directly (R-18).

## 9. Open questions

| # | Question | Default if not answered |
|---|---|---|
| Q-1 | Should L0 components that map to several modules (bbb-web, akka-apps) open L1 or a chooser? | **Decided 2026-12-08 (user): the default** — open L1 with those modules' packages highlighted (design §4.2). |
| Q-2 | Should the viewer be published, and where? | **Decided 2026-12-08 (user): Cloudflare Pages** (R-18). Was: commit only; publishing is the user's call. |
| Q-3 | Where should finding rows whose module cannot be determined go on L2? | An "Unassigned" card, listed last, plus a build warning. |
| Q-4 | Where does the app code live? | **Decided 2026-12-08 (user): `viewer/`** (design §2). |
| Q-5 | May the HTML be produced by a deterministic build instead of the skill writing it? | **Decided 2026-12-08 (user): yes, provided the result resembles the reference viewer** (R-19). |
| Q-6 | The GitHub repository is private; may the Cloudflare site be public? | **Decided 2026-12-08 (user): public is fine** (R-18.7). Rejected: Cloudflare Access; not publishing. |
| Q-7 | Build the viewer on Cloudflare (dist git-ignored) or commit `viewer/dist/index.html`? | **Decided 2026-12-08 (user): commit it, as specced.** Consequences: footer shows the content commit, not HEAD (R-14.4); no build timestamp (R-14.3); `index.html` is marked binary in git and rebuilt, never merged, on conflict (design §2). |
| Q-8 | What role does the viewer play in the class? | **Decided 2026-12-08 (user): first half slides, second half the viewer** (live walk-through). Presentation mode becomes Must (R-12). |
| Q-9 | UI language? | **Decided 2026-12-08 (user): English** (C-11). |
