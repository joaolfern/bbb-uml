# Diagram Viewer — Tasks

Status: MVP and phases 7–10 built 2026-12-09 (phase 6 waits for the user's Cloudflare project); first written 2026-12-08; refined the same day for user decisions Q-6–Q-9 (public site, committed bundle, presentation mode in the MVP, English UI); revised 2026-12-09 for Q-10–Q-13 (one Architecture level with Communication and Code layers tabs, four levels, last level Code, BBB look); revised again 2026-12-09 for the in-app code viewer (R-22) and language chips (R-23), then for Q-16/Q-17 (three levels Architecture → Design → Code; level icons). Implements [requirements.md](requirements.md) through [design.md](design.md). Phases follow the design's implementation plan (§11). Each task names the requirements it covers (`R-n`, `C-n`, `N-n`) and the design section it builds (`§n`).

Rules for whoever runs these:
- Work in order. **Phases 1–5 are the MVP** and must pass the checkpoint before any task in phase 6 or later starts (C-9).
- Tick a box only when its "done when" holds. If a task is skipped or cut, write the reason next to it; do not delete it.
- Never modify a `.puml` or anything in `bbb-source/` (C-1, C-5).
- No session handoff (CLAUDE.md, Session Handoff exception). This file is the state: before ending a session, tick finished tasks, add a one-line note to any task left in progress, and commit.
- The look follows the BBB design (R-19, design §9) from the first task. Keep the reference design canvas "Diagram viewer pages" (claude.ai artifact `Np9JLbqAd2Vd1cWxYKxri8`) open for comparison; it shows every level.
- User decisions of 2026-12-08: the code lives in `viewer/`; the site is published on Cloudflare Pages, publicly, although the repository is private; `viewer/dist/index.html` is committed; the build is deterministic; UI text is English; in the class the first half is slides and the second half a live walk-through in the viewer.
- User decisions of 2026-12-09: three levels (Architecture with Communication and Code layers tabs, Design with an index by module or by pattern, Code), shown with icons, not numbers; BBB navy and blue, no gradients, topbar with the BBB logo.
- `viewer/dist/index.html` is binary in git. On a merge conflict, take either side, run `make viewer` and commit the result; never edit it by hand.

## Phase 1 — Scaffold and base look (≈ 45 min)

- [x] **1.1 Create the Vite project in `viewer/`.** React 19 + TypeScript (strict), `@vitejs/plugin-react`. `base: './'`. — R-14, N-3, §2, §8.5
  - Done when: `npm run dev` serves a page.
- [x] **1.2 Add Tailwind 4 with the BBB tokens.** Use `tailwindcss` and `@tailwindcss/vite`, and create `src/index.css` with the `@theme` block of §9.1. — C-10, R-19.1, R-19.5, §9.1
  - Done when: `bg-panel`, `text-accent-fg`, `rounded-card` and `shadow-soft` work on a test element.
- [x] **1.3 Bundle the fonts.** Import `@fontsource/space-grotesk` (400/500/600) and `@fontsource/jetbrains-mono` (400/600), latin subset only. — R-19.2, C-3, §9.2
  - Done when: the built file renders both faces with the network off.
- [x] **1.4 `<Topbar>` and `<LevelBand>`.** — R-19.3, §7.2, §9.3
  - Copy `bbb-source/docs/static/img/logo.svg` once to `viewer/src/assets/bbb-logo.svg`, with its `<style>` rule turned into `fill` attributes, and commit it (the build must not read `bbb-source/`, C-6).
  - Navy topbar with logo, title and Find / Present / Keys buttons; white level band with the step badge, `h1` and purpose.
  - Done when: no `gradient` appears in the built CSS.
- [x] **1.5 Add Radix.** Install `radix-ui` and wrap the app root in `Tooltip.Provider`. — C-10, §7.3
- [x] **1.6 Make the build a single file.** Add `vite-plugin-singlefile`. — R-14.2, C-3, §8.5
  - Done when: `vite build` leaves only `dist/index.html`, and it opens from `file://` with a clean console.
- [x] **1.7 Wire the repo around it.** — R-14.1, C-4, §2, §8.5
  - `.gitignore`: add `viewer/node_modules/` and `viewer/src/generated/`.
  - `.gitattributes`: `viewer/dist/index.html binary`.
  - `package.json` scripts `data`, `check`, `dev`, `build`, `test`.
  - `Makefile` target `viewer: render`.
  - Commit `package-lock.json`.
- [x] **1.8 Write `src/types.ts`.** Types: `Manifest`, `LevelId`, `Module`, `DiagramEntry`, `Hotspot`, `ViewerData`, `FindingRow`, `Route`, `PathStep`. — N-3, §5.1, §7.5

## Phase 2 — Manifest and data generator (≈ 1 h)

- [x] **2.1 Write `diagrams/viewer.json`.** — R-13.1, R-1, §4.2–4.4, §5.1
  - The three levels of §5.1 and 15 modules (14 + `bbb-shared-notes-server`).
  - All 19 diagrams: the two Architecture tabs with the subsystems of §4.2 (modules, `focus`), the `connectionKinds` of R-20.3 and the Code layers hotspots of §4.3.
  - The Design metadata of §4.4. Copy each one-line description from the log's Diagram Index.
- [x] **2.2 SVG freshness check in `scripts/build-data.ts`.** — R-14.5, F-11, §8.1-1
  - Decode each SVG's `<?plantuml-src …?>` (PlantUML alphabet, raw inflate) and compare it with the `.puml` text between `@startuml` and `@enduml`.
  - Done when: it passes on a fresh `git clone` without re-rendering, and fails, naming the diagram, after changing a label in a `.puml`. Touching a file without changing it must not fail.
- [x] **2.3 Manifest validation.** Implement all checks of §5.3, items 1–7, printing one line per problem and exiting 1 on errors. — R-13.2, R-1.3, R-3.6, §5.3
- [x] **2.4 `.puml` parsing.** — R-3.6, R-7.3, §7.4, §7.8
  - Display labels per alias, for the hotspot fallback.
  - Evidence map `line0 → string[]`, with header and directory abbreviations expanded.
- [x] **2.5 SVG loading and the C-2 check.** Strip the prolog and `<?plantuml?>` PI. Resolve every hotspot by `data-qualified-name`, or by exact `<text>` match (F-3). — C-2, R-3.6, §7.4, §8.1-3
  - Done when: all `view-module-layers` packages resolve.
- [x] **2.5a Communication graph.** Nodes and edges of `view-system-pubsub` with label and kind (§7.11, F-13). — R-20.3
  - Done when: 42 edges, every label mapped to a kind, and `REDIS.C_TOAPPS` has 5 `publishes` and 1 `subscribes` edge.
- [x] **2.6 Reachability eval** (§5.3-8). — R-13.3, R-15.2
  - Done when: it lists unreached items, and the build fails if there are any.
- [x] **2.7 Write `src/generated/data.json`.** Sorted keys; the content commit (short hash + date of the last commit touching an input) and the dirty flag go in `build` only; no wall-clock time. — R-14.3, R-14.4, §8.1-6, §8.2
  - Done when: two runs produce byte-identical files.
- [x] **2.8 `--check` mode and build summary.** — §8.1-7
  - Done when: `npm run check` passes on the current repo.

## Phase 3 — App shell and navigation (≈ 1.5 h)

- [x] **3.1 `useHashRoute`.** Parse and format the routes of §6, `navigate()`, `hashchange`. — R-9, R-4.3, §6, §7.5
  - Done when: an unknown hash falls back to Architecture (Communication) with a message.
- [x] **3.2 `canonicalPath(route, data)`.** — R-4.1, R-9.1, §4.1
  - Builds the breadcrumb path Architecture → Design (index, optional module) → Design diagram → Code, keeping the Architecture tab and selection.
- [x] **3.3 Layout grid and hint line.** Three columns, `13rem / 1fr / 400px`, max width 1480 px. The hint line shows `kbd` shortcuts and the content commit with its date ("+ local changes" when dirty). — R-14.4, R-19.3, §7.2, §9.3
  - Note (2026-12-09): the hint line drops "↑↓ levels" (arrows pan the diagram, R-5.2; ←/→ are the Code steps); it shows Backspace, /, F, zoom keys, ←/→ and ?.
- [x] **3.4 `<LayerLadder>`.** — R-2, R-1.2, R-19.3, §7.2, §7.3, §9.3
  - Three rungs, each with its level icon (§7.2: connected nodes, class boxes, `</>`), the name and the count; no numbers or "L" codes.
  - States: current = blue border, light blue fill, solid blue badge; on path = darker blue border; available.
  - `aria-current`; a Radix `Tooltip` with each level's purpose.
  - Clicking a rung behaves as in R-2.4.
- [x] **3.5 `<Breadcrumb>`.** Mono, small. `nav` + `ol`, every segment clickable; Backspace / `Alt+↑` goes up. — R-4.1, R-4.2
- [x] **3.6 Canvas caption.** Mono uppercase caption in the canvas toolbar; on Design, pattern, central class, and role and confidence chips. — R-1.2, R-7.1, §9.3
- [x] **3.7 `<DiagramView>` + `<DiagramCanvas>`.** — R-5.1, C-2, §7.4, §9.3
  - The canvas card of §9.3: 14 px radius, white, `shadow-card`, flat `panel-2` behind the diagram.
  - The SVG mounted once (memoised per id) and fitted to the card.
  - Done when: both Architecture tabs (Radix `Tabs`, R-21.1) and every Design diagram display.

## Phase 4 — Pan/zoom and hotspots (≈ 1.5 h)

- [x] **4.1 `usePanZoom`.** Wheel/pinch zoom anchored at the pointer, clamped to 0.1–8. — R-5, R-16.3, §7.6
  - Drag to pan; a click passes through under 4 px of movement.
  - Keys `+ - 0 1` and the arrows; refit on `ResizeObserver`.
  - Non-passive wheel listener.
- [x] **4.2 `<ZoomControls>`.** Radix `Toolbar` with −, percentage, +, fit, styled as small bordered buttons (§9.3). — R-5.2, §7.3, §9.3
  - Note: a `role="toolbar"` group of plain buttons, not the Radix `Toolbar` primitive (no roving focus needed for 4 buttons).
- [x] **4.3 Overlay layer and `<Hotspot>`.** — R-3.1, R-3.4, R-3.5, R-16.1, §7.4
  - Geometry from `getBBox`, using both resolution paths.
  - Transparent rect plus a ⤵ badge, focusable, with `aria-label` and a Radix `Tooltip`.
  - Accent outline and fill on hover and focus.
  - Click, Enter or Space navigates.
- [x] **4.4 Code layers focus.** Draw the selected subsystem's `focus` aliases as navy overlays (12 % fill, 60 % outline); non-JVM selection shows "Code layers cover Core-JVM only". — R-21.2, §4.3, §9.1
  - Done when: selecting `bbb-web` on Communication and switching tab highlights its 8 source roots.
- [x] **4.5 Communication selection.** `<SelectionOverlay>`: edge redraw from the base `<path>`/`<polygon>`, node outline, fade rect; Esc clears. — R-20.1, R-20.2, R-20.4, §7.11
  - Done when: selecting `to-akka-apps-redis-channel` highlights 5 publishers, 1 subscriber and their 6 arrows, exactly on top of the SVG arrows.
- [x] **4.6 `<SidePanel>` for channels and subsystems.** Edges grouped by label, other ends as buttons that move the selection, code-module links, "Show code layers". — R-20.1, R-20.2, R-3.1, §7.11
- [x] **4.7 `<KindFilter>`.** Radix `ToggleGroup` of connection kinds with edge counts; exclusive with a node selection (QA F5). — R-20.3, §7.3, §7.11

## Phase 5 — Design index, Code (≈ 1.5 h)

- [x] **5.1 `<DesignIndex>` By module.** Radix `Tabs` By module / By pattern; one `<ModuleGroup>` per module (Accordion per pattern, Design links with role chip and central class); module filter from the URL shows that group in full and the others as compact cards; modules without findings are marked. — R-6.1, R-6.2, R-6.5, R-19.3, §7.9, §9.3
- [x] **5.2 `<DesignIndex>` By pattern.** Grouped by pattern, presented first, rejected last, each entry with its module. — R-6.6, R-7.4
- [x] **5.4 Findings parser in `build-data.ts`.** Parse the `## Findings` and `## Rejected Candidates` tables and assign modules. — R-8.2, N-5, §8.3
  - Done when: every Design diagram's row is found, or a warning names it.
  - Note: rows are matched by the Diagram cell's `.puml` link first, by central class second (the composite `Frame` row has no link).
- [x] **5.5 `<CodePage>` (MVP).** — R-8.1–8.8, C-7, §7.10, §8.4
  - Steps from the snippet parts (title / description split at the first colon); `<StepList>` and `<CodeView>` showing the snippet's own fenced code (R-8.8) until phase 7.
  - `<DiagramPreview>` top right with the step's class outlined; click opens Design.
  - Finding row and Presented Example in closed drawers, each labelled with its source file.
  - "Other evidence" step; "No snippet" message when there is none.
  - Done when: `#/code/strategy-RecordingService?step=3` shows step 3 "Context" with `MeetingService.java:832-834`, and ← / → move between the 6 steps (+ Other evidence).
  - Note: a part whose description has no colon (strategy part 3) takes its class name as title.
- [x] **5.6 "Code" action and findings-file link on Design.** — R-3.3, R-7.2

- [x] **5.7a Presentation mode core.** `F` toggles fullscreen on the app root; the topbar and level band collapse to one navy row; Radix portals get the app root as `container`. — R-12.1, R-12.2, §7.2
  - Done when: at 1280×720 in fullscreen, the shortcut dialog and a hotspot tooltip are visible, and base text is ≥ 16 px.

### MVP checkpoint
- [x] **5.7** `make viewer` succeeds on a clean clone without `bbb-source/`; a second run leaves `viewer/dist/index.html` byte-identical. — R-14, R-14.3, C-6
- [x] **5.8** Communication demo path, by mouse and by keyboard. — requirements §8
  - Architecture › Communication → channel `to-akka-apps-redis-channel` → filter "Shared database" → subsystem `bbb-web` → Code layers (8 roots highlighted) → `bbb-common-web/src/main/java` → Design index filtered to `bbb-common-web` → `Strategy: RecordingService` → Code.
  - Backspace ×3 returns to Architecture with the same tab and selection.
- [x] **5.9** Non-JVM demo path. — R-20.2, R-21.2
  - Architecture › Communication → `html5 client` → panel link `bigbluebutton-html5` (Design index filtered) → `Observer: ObservableStorage` → Code; Code layers shows the Core-JVM-only notice.
- [x] **5.10** `viewer/dist/index.html` opens from disk with the network off and a clean console. — C-3
- [ ] **5.10a** Rehearse both demo paths in presentation mode (`F`) at 1280×720, as the second half of the class will run them. — R-12.4
  - In progress: run headless at 1280×720 in fullscreen (both paths pass, dialogs visible in fullscreen); the presenter's own rehearsal is still to do.
- [ ] **5.11** Commit `viewer/dist/index.html`, the manifest and the sources, and push.
  - Committed (5fa5556d70 sources, 4ae5a81c23 bundle); push pending.

## Phase 6 — Publish on Cloudflare Pages (≈ 20 min + user)

- [ ] **6.1 User: create the Cloudflare Pages project.** — R-18, §14.1, §14.4
  - Connect the GitHub repository with the settings of §14.1: production branch `refactor`, empty build command, output directory `viewer/dist`, proposed name `bbb-uml-viewer`.
  - If the Git integration is not possible, run `! npx wrangler@4 login` instead and continue with 6.2b.
- [ ] **6.2 Check the first deployment.** It must come from the commit of 5.11. — R-18.1, R-18.3
  - *6.2b (fallback):* `npx wrangler@4 pages deploy viewer/dist --project-name=bbb-uml-viewer --branch=refactor` (§14.3).
- [ ] **6.3 Verify the published site.** — R-18.4, R-18.5, R-18.6
  - The URL loads.
  - `#/design/strategy-RecordingService` and `#/architecture?select=REDIS.C_TOAPPS` open directly.
  - The footer's content commit matches the one in the local build.
  - Only `index.html` is served.
- [ ] **6.4 Record the URL.** Add it to the log's Diagram Index. — §14.4

## Phase 7 — Card counts, code viewer, language chips (≈ 2.25 h)

- [x] **7.1 Per-pattern counts on cards.** Confidence chips and the rejected count. — R-6.3, §9.1
- [x] **7.2 Finding rows without a diagram.** Show them as plain lines on cards, folded under one count line per pattern (closed by default); put unknown modules on an "Unassigned" card. — R-6.4, Q-3
- [x] **7.3 "Presented Example" section on the Code page.** Render it in a Radix `Collapsible`, closed by default. — R-8.3, C-7
- [x] **7.4 Excerpt cache.** `scripts/build-excerpts.ts` + `npm run excerpts`; commit `viewer/data/code-excerpts.json`. — R-22.4–22.6, C-5, §8.6
  - Done when: it refuses a `bbb-source/` not at the pinned commit, the cache is under 800 KB, and `MeetingService.java:870` is in it.
  - Done: 143 files, 352 KB; 7 paths resolved by suffix (relative or bare names in the findings), recorded in the cache's `resolve` map; 1 unresolved (`scripts/jvm_root_deps.py`, a script of this repository, not BBB code).
- [x] **7.5 Real excerpts in `<CodeView>`.** Prism (GitHub-light token colours), line numbers, cited-line highlight, ⇡ / ⇣ bars, gap bars, "GitHub ↗". — R-22.2–22.4, §7.12
  - Done when: step 3 of `strategy-RecordingService` shows `MeetingService.java` 820–846 from the cache with 832–834 highlighted, with the network off.
- [x] **7.6 Citations navigate to Code.** Design side panel and subsystem panel citations go to `#/code/<diagram>?cite=…`, landing on the matching step or Other evidence. — R-22.1, §7.12
- [x] **7.7 Language chips.** `languages` per module in the manifest; `simple-icons` paths into `data.icons`; `<LangChip>` on module groups, compact cards and the Code view's file header. — R-23, §7.13

## Phase 8 — Evidence comments in the Design side panel (≈ 45 min)

- [x] **8.1 Evidence comments in `<SidePanel>` on Design.** A delegated click finds `data-source-line`. — R-7.3, F-2, §7.8, §9.3
  - The panel is sticky, with a dashed `.panel-head` divider.
  - Evidence lines in mono with `path:line` links, inside a Radix `ScrollArea`.
  - Chips at the bottom.
  - Empty block → "No evidence comment above this element".

## Phase 9 — Find, presentation mode, accessibility, look check (≈ 1 h)

- [x] **9.1 `<FindDialog>` on `/`.** Radix `Dialog` with a listbox. — R-10, §7.3
  - Matches ids, central classes, patterns and modules.
  - Selecting a result opens it with the canonical path.
- [x] **9.2 `<ShortcutsDialog>` on `?`.** Global key handling ignores inputs and open dialogs. — R-11, §7.7
- [x] **9.3 Presentation-mode extras.** (The core is task 5.7a.) — R-12.3, §7.2
  - `L` collapses the ladder; `E` toggles the side panel.
- [x] **9.4 `<Announcer>`.** An `aria-live` region announces view changes. — R-16.2, R-16.3
  - Done when: focus rings are visible everywhere and `motion-safe` transitions are respected.
- [x] **9.5 Look check.** Screenshot each level next to the reference design canvas. — R-19, §10
  - Compare topbar, level band, ladder, colours, chips and side panel; confirm no gradients.
  - Done against the design canvas by screenshot (headless Chromium); topbar, level band, ladder, chips, no gradients (also asserted by `check-dist.ts`).

## Phase 10 — Skill, tests, records (≈ 45 min)

- [x] **10.1 Vitest tests on the real repo files.** — N-3, N-5, §10
  - The findings-table parser.
  - The evidence and abbreviation parser.
  - Hotspot text matching.
  - The freshness rule (embedded-source decoding, F-11).
- [x] **10.2 Single-file assertion.** After `vite build`, only `dist/index.html` exists, with no relative or remote `src`/`href` and no `fonts.googleapis`. — R-14.2, C-3
- [x] **10.3 Create the skill.** Use `anthropic-skills:skill-creator` to create `.claude/skills/build-diagram-viewer/SKILL.md`. — R-15
  - It covers adding a diagram to the manifest, running `npm run excerpts` when citations changed and `bbb-source/` is present, running `make viewer`, reading the errors, and that pushing `viewer/dist/` redeploys Cloudflare.
  - Its check is the reachability eval.
  - Note: written with the skill-creator guidance; the user asked for no evals.
- [ ] **10.4 Record GIFs of both demo paths on the published URL.** Blocked: needs the Cloudflare site (6.1, user). Use Claude in Chrome. — §10
- [ ] **10.5 Update the log.** Add a Diagram Index entry for the viewer (file and URL) and tick the viewer milestones in Current Status. — CLAUDE.md
- [x] **10.6 Confirm nothing else changed.** Run `python3 scripts/lint_puml.py` and `check_citations.py` on the log; the output must match the earlier runs. — C-1
- [x] **10.7 Independent QA audit** (added 2026-12-09). General-purpose subagent, inherited model (claude-opus-5-5), read-only, headless Chromium, 179 routes; dispatch `prompts/2026-12-08_23-24_viewer-app-specs-refinement/agents/15_2026-12-09_00-50-17_dispatch-qa-audit-abddb38ba6934c578.md`.
  - 12 findings (6 major, 6 minor). Fixed: F1 Backspace ×3, F2 cited line scrolled into view, F3/F4 Design index from finding rows and full module groups, F5 chips exclusive with selection, F7 finding-row citations, F8 bad `?step=`, F9 `npm run check` on a fresh clone, F10 code-layers tooltips and badge size, F11 Architecture selection restored. Partial: F6 (taller canvas; at 1280×720 present with `F`). Not done: F12 (no preview outline for steps citing files outside the diagram), optional.

## Later (could)

- [x] **11.1 Code-page diagram thumbnail.** — R-8.6
- [ ] **11.2 Zoom in the URL hash.** Add the `&z=` suffix. — R-9 (S)
- [ ] **11.3 Module `.puml` diagrams.** They would replace the generated module groups; hotspots already target module ids. — R-6.6
- [ ] **11.4 Dark mode.** A navy-based dark palette, with diagrams on a white paper card. — R-17
- [ ] **11.6 Message tour.** Step through one evidence-backed message flow on the Communication tab (needs source evidence per step, C-7). — design §13
- [ ] **11.5 Switch the Cloudflare production branch to `main`.** Do it once `refactor` is merged. — §14.1
