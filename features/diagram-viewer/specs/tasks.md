# Diagram Viewer — Tasks

Status: not started, 2026-12-08; refined the same day for user decisions Q-6–Q-9 (public site, committed bundle, presentation mode in the MVP, English UI). Implements [requirements.md](requirements.md) through [design.md](design.md). Phases follow the design's implementation plan (§11). Each task names the requirements it covers (`R-n`, `C-n`, `N-n`) and the design section it builds (`§n`).

Rules for whoever runs these:
- Work in order. **Phases 1–5 are the MVP** and must pass the checkpoint before any task in phase 6 or later starts (C-9).
- Tick a box only when its "done when" holds. If a task is skipped or cut, write the reason next to it; do not delete it.
- Never modify a `.puml` or anything in `bbb-source/` (C-1, C-5).
- No session handoff (CLAUDE.md, Session Handoff exception). This file is the state: before ending a session, tick finished tasks, add a one-line note to any task left in progress, and commit.
- The look follows the reference viewer from the first task (R-19, design §9). Keep the reference template open for comparison: `skills/architecture-diagram/assets/template.html` of konraddzbik/architecture-diagram-skill, in light mode (`T`).
- User decisions of 2026-12-08: the code lives in `viewer/`; the site is published on Cloudflare Pages, publicly, although the repository is private; `viewer/dist/index.html` is committed; the build is deterministic but must look like the reference; UI text is English; in the class the first half is slides and the second half a live walk-through in the viewer.
- `viewer/dist/index.html` is binary in git. On a merge conflict, take either side, run `make viewer` and commit the result; never edit it by hand.

## Phase 1 — Scaffold and base look (≈ 45 min)

- [ ] **1.1 Create the Vite project in `viewer/`.** React 19 + TypeScript (strict), `@vitejs/plugin-react`. `base: './'`. — R-14, N-3, §2, §8.5
  - Done when: `npm run dev` serves a page.
- [ ] **1.2 Add Tailwind 4 with the reference tokens.** Use `tailwindcss` and `@tailwindcss/vite`, and create `src/index.css` with the `@theme` block of §9.1, including the MIT notice comment. — C-10, R-19.1, R-19.5, §9.1
  - Done when: `bg-panel`, `text-accent-fg`, `rounded-card` and `shadow-soft` work on a test element.
- [ ] **1.3 Bundle the fonts.** Import `@fontsource/space-grotesk` (400/500/600) and `@fontsource/jetbrains-mono` (400/600), latin subset only. — R-19.2, C-3, §9.2
  - Done when: the built file renders both faces with the network off.
- [ ] **1.4 Page background and `<Header>`.** — R-19.3, §9.3
  - The reference's three radial gradients and the masked 48 px grid.
  - The eyebrow pill with its dot.
  - The h1 with gradient accent, and the subtitle.
- [ ] **1.5 Add Radix.** Install `radix-ui` and wrap the app root in `Tooltip.Provider`. — C-10, §7.3
- [ ] **1.6 Make the build a single file.** Add `vite-plugin-singlefile`. — R-14.2, C-3, §8.5
  - Done when: `vite build` leaves only `dist/index.html`, and it opens from `file://` with a clean console.
- [ ] **1.7 Wire the repo around it.** — R-14.1, C-4, §2, §8.5
  - `.gitignore`: add `viewer/node_modules/` and `viewer/src/generated/`.
  - `.gitattributes`: `viewer/dist/index.html binary`.
  - `package.json` scripts `data`, `check`, `dev`, `build`, `test`.
  - `Makefile` target `viewer: render`.
  - Commit `package-lock.json`.
- [ ] **1.8 Write `src/types.ts`.** Types: `Manifest`, `LevelId`, `Module`, `DiagramEntry`, `Hotspot`, `ViewerData`, `FindingRow`, `Route`, `PathStep`. — N-3, §5.1, §7.5

## Phase 2 — Manifest and data generator (≈ 1 h)

- [ ] **2.1 Write `diagrams/viewer.json`.** — R-13.1, R-1, §4.2–4.4, §5.1
  - Levels L0–L4 and 15 modules (14 + `bbb-shared-notes-server`).
  - All 19 diagrams, with the L0/L1 hotspots of §4.2–4.3 (Q-1 decided: multi-module processes open L1 focused).
  - The L3 metadata of §4.4. Copy each one-line description from the log's Diagram Index.
- [ ] **2.2 SVG freshness check in `scripts/build-data.ts`.** — R-14.5, F-11, §8.1-1
  - Decode each SVG's `<?plantuml-src …?>` (PlantUML alphabet, raw inflate) and compare it with the `.puml` text between `@startuml` and `@enduml`.
  - Done when: it passes on a fresh `git clone` without re-rendering, and fails, naming the diagram, after changing a label in a `.puml`. Touching a file without changing it must not fail.
- [ ] **2.3 Manifest validation.** Implement all checks of §5.3, items 1–7, printing one line per problem and exiting 1 on errors. — R-13.2, R-1.3, R-3.6, §5.3
- [ ] **2.4 `.puml` parsing.** — R-3.6, R-7.3, §7.4, §7.8
  - Display labels per alias, for the hotspot fallback.
  - Evidence map `line0 → string[]`, with header and directory abbreviations expanded.
- [ ] **2.5 SVG loading and the C-2 check.** Strip the prolog and `<?plantuml?>` PI. Resolve every hotspot by `data-qualified-name`, or by exact `<text>` match (F-3). — C-2, R-3.6, §7.4, §8.1-3
  - Done when: all `view-module-layers` packages resolve.
- [ ] **2.6 Reachability eval** (§5.3-8). — R-13.3, R-15.2
  - Done when: it lists unreached items, and the build fails if there are any.
- [ ] **2.7 Write `src/generated/data.json`.** Sorted keys; the content commit (short hash + date of the last commit touching an input) and the dirty flag go in `build` only; no wall-clock time. — R-14.3, R-14.4, §8.1-6, §8.2
  - Done when: two runs produce byte-identical files.
- [ ] **2.8 `--check` mode and build summary.** — §8.1-7
  - Done when: `npm run check` passes on the current repo.

## Phase 3 — App shell and navigation (≈ 1.5 h)

- [ ] **3.1 `useHashRoute`.** Parse and format the routes of §6, `navigate()`, `hashchange`. — R-9, R-4.3, §6, §7.5
  - Done when: an unknown hash falls back to L0 with a message.
- [ ] **3.2 `canonicalPath(route, data)`.** — R-4.1, R-9.1, §4.1
  - Builds the breadcrumb path L0 → (L1 if Core-JVM) → L2 → L3 → L4.
  - Marks skipped levels.
- [ ] **3.3 Layout grid and hint line.** Three columns, `13rem / 1fr / 400px`, max width 1480 px. The hint line shows `kbd` shortcuts and the content commit with its date ("+ local changes" when dirty). — R-14.4, R-19.3, §7.2, §9.3
- [ ] **3.4 `<LayerLadder>` in flow-tab style.** — R-2, R-1.2, R-19.3, §7.2, §7.3, §9.3
  - Five rungs, each with a `.num` badge `L0`…`L4`, the name and the count.
  - States: current = pressed tab (mint border, gradient, halo); on path = accent border; available; skipped = dashed and muted.
  - `aria-current`; a Radix `Tooltip` with each level's purpose.
  - Clicking a rung behaves as in R-2.4.
- [ ] **3.5 `<Breadcrumb>`.** Mono, small. `nav` + `ol`, every segment clickable; Backspace / `Alt+↑` goes up. — R-4.1, R-4.2
- [ ] **3.6 `<ViewHeader>`.** The canvas caption in the reference's mono uppercase style, with the level name and purpose; for L3, pattern, central class, and role and confidence chips. — R-1.2, R-7.1, §9.3
- [ ] **3.7 `<DiagramView>` + `<DiagramCanvas>`.** — R-5.1, C-2, §7.4, §9.3
  - The reference canvas card: 18 px radius, gradient, `shadow-soft`, inner grid.
  - The SVG mounted once (memoised per id) and fitted to the card.
  - Done when: L0, L1 and every L3 diagram display.

## Phase 4 — Pan/zoom and hotspots (≈ 1.5 h)

- [ ] **4.1 `usePanZoom`.** Wheel/pinch zoom anchored at the pointer, clamped to 0.1–8. — R-5, R-16.3, §7.6
  - Drag to pan; a click passes through under 4 px of movement.
  - Keys `+ - 0 1` and the arrows; refit on `ResizeObserver`.
  - Non-passive wheel listener.
- [ ] **4.2 `<ZoomControls>`.** Radix `Toolbar` with −, percentage, +, fit, styled like the reference's player buttons. — R-5.2, §7.3, §9.3
- [ ] **4.3 Overlay layer and `<Hotspot>`.** — R-3.1, R-3.4, R-3.5, R-16.1, §7.4
  - Geometry from `getBBox`, using both resolution paths.
  - Transparent rect plus a ⤵ badge, focusable, with `aria-label` and a Radix `Tooltip`.
  - Accent outline and fill on hover and focus.
  - Click, Enter or Space navigates.
- [ ] **4.4 L1 focus highlight.** Draw `focus` aliases from the route as overlays in `orch` at 12 % alpha. — R-3.1, §4.2, §9.1
  - Done when: clicking `bbb-web` on L0 highlights its 8 packages.

## Phase 5 — L2, L3 index, L4 (≈ 1.5 h)

- [ ] **5.1 `<ModuleIndex>`.** Card grid; modules without findings are marked. — R-6.5, §7.9
- [ ] **5.2 `<ModuleCard>`, diagrams only, in the reference node-card style.** A Radix `Accordion` per pattern; L3 links with role chip and central class. — R-6.1, R-6.2, R-19.3, §7.9, §9.3
- [ ] **5.3 `<PatternIndex>`.** Grouped by pattern: presented first, rejected last. — R-7.4
- [ ] **5.4 Findings parser in `build-data.ts`.** Parse the `## Findings` and `## Rejected Candidates` tables and assign modules. — R-8.2, N-5, §8.3
  - Done when: every L3 diagram's row is found, or a warning names it.
- [ ] **5.5 `<EvidencePage>`.** — R-8.1, R-8.2, R-8.4, C-7, §7.10, §8.4
  - The `<FindingRow>` definition list.
  - The snippet through `<Markdown>` (`react-markdown` + `remark-gfm`), with relative repo links shown as text.
  - "No snippet" message when there is none.
  - Each section labelled with its source file.
- [ ] **5.6 "Evidence" action and findings-file link on L3.** — R-3.3, R-7.2

- [ ] **5.7a Presentation mode core.** `F` toggles fullscreen on the app root; the header collapses to the eyebrow and the breadcrumb; Radix portals get the app root as `container`. — R-12.1, R-12.2, §7.2
  - Done when: at 1280×720 in fullscreen, the shortcut dialog and a hotspot tooltip are visible, and base text is ≥ 16 px.

### MVP checkpoint
- [ ] **5.7** `make viewer` succeeds on a clean clone without `bbb-source/`; a second run leaves `viewer/dist/index.html` byte-identical. — R-14, R-14.3, C-6
- [ ] **5.8** JVM demo path, by mouse and by keyboard. — requirements §8
  - L0 → `bbb-web` → L1 → `bbb-common-web/src/main/java` → L2 → `Strategy: RecordingService` → L3 → Evidence → L4.
  - Backspace ×4 returns to L0.
- [ ] **5.9** Non-JVM demo path. — R-2.5
  - L0 → `html5 client` → L2 `bigbluebutton-html5` (L1 shown skipped) → `Observer: ObservableStorage` → L4.
- [ ] **5.10** `viewer/dist/index.html` opens from disk with the network off and a clean console. — C-3
- [ ] **5.10a** Rehearse both demo paths in presentation mode (`F`) at 1280×720, as the second half of the class will run them. — R-12.4
- [ ] **5.11** Commit `viewer/dist/index.html`, the manifest and the sources, and push.

## Phase 6 — Publish on Cloudflare Pages (≈ 20 min + user)

- [ ] **6.1 User: create the Cloudflare Pages project.** — R-18, §14.1, §14.4
  - Connect the GitHub repository with the settings of §14.1: production branch `refactor`, empty build command, output directory `viewer/dist`, proposed name `bbb-uml-viewer`.
  - If the Git integration is not possible, run `! npx wrangler@4 login` instead and continue with 6.2b.
- [ ] **6.2 Check the first deployment.** It must come from the commit of 5.11. — R-18.1, R-18.3
  - *6.2b (fallback):* `npx wrangler@4 pages deploy viewer/dist --project-name=bbb-uml-viewer --branch=refactor` (§14.3).
- [ ] **6.3 Verify the published site.** — R-18.4, R-18.5, R-18.6
  - The URL loads.
  - `#/L3/strategy-RecordingService` opens directly.
  - The footer's content commit matches the one in the local build.
  - Only `index.html` is served.
- [ ] **6.4 Record the URL.** Add it to the log's Diagram Index. — §14.4

## Phase 7 — Card counts and evidence extras (≈ 1 h)

- [ ] **7.1 Per-pattern counts on cards.** Confidence chips and the rejected count. — R-6.3, §9.1
- [ ] **7.2 Finding rows without a diagram.** Show them as plain lines on cards, folded under one count line per pattern (closed by default); put unknown modules on an "Unassigned" card. — R-6.4, Q-3
- [ ] **7.3 "Presented Example" section on L4.** Render it in a Radix `Collapsible`, closed by default. — R-8.3, C-7
- [ ] **7.4 GitHub links.** `path:line` citations link to the pinned commit and open in a new tab. — R-8.5

## Phase 8 — Evidence side panel (≈ 45 min)

- [ ] **8.1 `<EvidencePanel>` in the reference `aside` style.** A delegated click finds `data-source-line`. — R-7.3, F-2, §7.8, §9.3
  - The panel is sticky, with a dashed `.panel-head` divider.
  - Evidence lines in the `.panel-src` style, with links, inside a Radix `ScrollArea`.
  - Chips at the bottom.
  - Empty block → "No evidence comment above this element".

## Phase 9 — Find, presentation mode, accessibility, similarity (≈ 1 h)

- [ ] **9.1 `<FindDialog>` on `/`.** Radix `Dialog` with a listbox. — R-10, §7.3
  - Matches ids, central classes, patterns and modules.
  - Selecting a result opens it with the canonical path.
- [ ] **9.2 `<ShortcutsDialog>` on `?`.** Global key handling ignores inputs and open dialogs. — R-11, §7.7
- [ ] **9.3 Presentation-mode extras.** (The core is task 5.7a.) — R-12.3, §7.2
  - `L` collapses the ladder; `E` toggles the side panel.
- [ ] **9.4 `<Announcer>`.** An `aria-live` region announces view changes. — R-16.2, R-16.3
  - Done when: focus rings are visible everywhere and `motion-safe` transitions are respected.
- [ ] **9.5 Similarity check.** Take screenshots of the viewer and of the reference template in light mode, side by side. — R-19, §10
  - Compare palette, typefaces, header, tabs/ladder, canvas card and side panel.
  - Fix differences that are not justified by R-19.4.

## Phase 10 — Skill, tests, records (≈ 45 min)

- [ ] **10.1 Vitest tests on the real repo files.** — N-3, N-5, §10
  - The findings-table parser.
  - The evidence and abbreviation parser.
  - Hotspot text matching.
  - The freshness rule (embedded-source decoding, F-11).
- [ ] **10.2 Single-file assertion.** After `vite build`, only `dist/index.html` exists, with no relative or remote `src`/`href` and no `fonts.googleapis`. — R-14.2, C-3
- [ ] **10.3 Create the skill.** Use `anthropic-skills:skill-creator` to create `.claude/skills/build-diagram-viewer/SKILL.md`. — R-15
  - It covers adding a diagram to the manifest, running `make viewer`, reading the errors, and that pushing `viewer/dist/` redeploys Cloudflare.
  - Its check is the reachability eval.
- [ ] **10.4 Record GIFs of both demo paths on the published URL.** Use Claude in Chrome. — §10
- [ ] **10.5 Update the log.** Add a Diagram Index entry for the viewer (file and URL) and tick the viewer milestones in Current Status. — CLAUDE.md
- [ ] **10.6 Confirm nothing else changed.** Run `python3 scripts/lint_puml.py` and `check_citations.py` on the log; the output must match the earlier runs. — C-1

## Later (could)

- [ ] **11.1 L4 diagram thumbnail.** — R-8.6
- [ ] **11.2 Zoom in the URL hash.** Add the `&z=` suffix. — R-9 (S)
- [ ] **11.3 Module `.puml` diagrams.** They would replace generated cards; hotspots already target module ids. — R-6.6
- [ ] **11.4 Dark mode.** Use the reference's dark palette (its `:root` defaults), with diagrams on a white paper card. — R-17
- [ ] **11.5 Switch the Cloudflare production branch to `main`.** Do it once `refactor` is merged. — §14.1
