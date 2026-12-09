# Diagram Viewer — Tasks

Status: not started, 2026-12-08. Implements [requirements.md](requirements.md) through [design.md](design.md). Phases follow the design's implementation plan (§11). Each task names the requirements it covers (`R-n`, `C-n`, `N-n`) and the design section it builds (`§n`).

Rules for whoever runs these:
- Work in order. **Phases 1–5 are the MVP** and must pass the checkpoint before any task in phase 6 or later starts (C-9).
- Tick a box only when its "done when" holds. If a task is skipped or cut, write the reason next to it; do not delete it.
- Never modify a `.puml` or anything in `bbb-source/` (C-1, C-5).
- Assumption still open: the app code lives in `viewer/` (design §2). If the user moves it into `features/diagram-viewer/`, change the paths in design §2 and §8.5 first.

## Phase 1 — Scaffold (≈ 30 min)

- [ ] **1.1 Create the Vite project in `viewer/`.** React 19 + TypeScript (strict), `@vitejs/plugin-react`. `base: './'`. — R-14, N-3, §2, §8.5
  - Done when: `npm run dev` serves a page that says "BBB · UML".
- [ ] **1.2 Add Tailwind 4.** Use `tailwindcss` and `@tailwindcss/vite`, and create `src/index.css` with the `@theme` tokens of §9. — C-10, C-8, §9
  - Done when: `bg-paper` and `text-accent` work on a test element.
- [ ] **1.3 Add Radix.** Install `radix-ui` and wrap the app root in `Tooltip.Provider`. — C-10, §7.3
- [ ] **1.4 Make the build a single file.** Add `vite-plugin-singlefile`. — R-14.2, C-3, §8.5
  - Done when: `vite build` leaves only `dist/index.html`, and that file opens from `file://` with a clean console.
- [ ] **1.5 Wire the repo around it.** — R-14.1, C-4, §2, §8.5
  - `.gitignore`: add `viewer/node_modules/` and `viewer/src/generated/`.
  - `package.json` scripts `data`, `check`, `dev`, `build`, `test`.
  - `Makefile` target `viewer: render`.
  - Commit `package-lock.json`.
- [ ] **1.6 Write `src/types.ts`.** Types: `Manifest`, `LevelId`, `Module`, `DiagramEntry`, `Hotspot`, `ViewerData`, `FindingRow`, `Route`, `PathStep`. — N-3, §5.1, §7.5

## Phase 2 — Manifest and data generator (≈ 1 h)

- [ ] **2.1 Write `diagrams/viewer.json`.** — R-13.1, R-1, §4.2–4.4, §5.1
  - Levels L0–L4 and 15 modules (14 + `bbb-shared-notes-server`).
  - All 19 diagrams, with the L0/L1 hotspots of §4.2–4.3 (Q-1 decided: multi-module processes open L1 focused).
  - The L3 metadata of §4.4. Copy each one-line description from the log's Diagram Index.
- [ ] **2.2 Write `scripts/build-data.ts`: SVG check.** Every `.puml` has an SVG newer than itself. — R-14.5, §8.1-1
- [ ] **2.3 Manifest validation.** Implement all checks of §5.3, items 1–7, printing one line per problem and exiting 1 on errors. — R-13.2, R-1.3, R-3.6, §5.3
- [ ] **2.4 `.puml` parsing.** — R-3.6, R-7.3, §7.4, §7.8
  - Display labels per alias, for the hotspot fallback.
  - Evidence map `line0 → string[]`, with header and directory abbreviations expanded.
- [ ] **2.5 SVG loading and the C-2 check.** Strip the prolog and `<?plantuml?>` PI. Resolve every hotspot by `data-qualified-name`, or by exact `<text>` match (F-3). — C-2, R-3.6, §7.4, §8.1-3
  - Done when: all `view-module-layers` packages resolve.
- [ ] **2.6 Reachability eval** (§5.3-8). — R-13.3, R-15.2
  - Done when: it lists unreached items, and the build fails if there are any.
- [ ] **2.7 Write `src/generated/data.json`.** Sorted keys; the build time and short commit go in `build` only. — R-14.3, R-14.4, §8.1-6, §8.2
  - Done when: two runs differ only in `build`.
- [ ] **2.8 `--check` mode and build summary.** — §8.1-7
  - Done when: `npm run check` passes on the current repo.

## Phase 3 — App shell and navigation (≈ 1.5 h)

- [ ] **3.1 `useHashRoute`.** Parse and format the routes of §6, `navigate()`, `hashchange`. — R-9, R-4.3, §6, §7.5
  - Done when: an unknown hash falls back to L0 with a message.
- [ ] **3.2 `canonicalPath(route, data)`.** — R-4.1, R-9.1, §4.1
  - Builds the breadcrumb path L0 → (L1 if Core-JVM) → L2 → L3 → L4.
  - Marks skipped levels.
- [ ] **3.3 Layout grid and `<Footer>`.** The footer shows the build time and commit. — R-14.4, §7.2
- [ ] **3.4 `<LayerLadder>`.** — R-2, R-1.2, §7.2, §7.3
  - Five rungs with code, name and count.
  - States: current, on path, available, skipped; `aria-current`; Radix `Tooltip` showing each level's purpose.
  - Clicking a rung behaves as in R-2.4.
- [ ] **3.5 `<Breadcrumb>`.** `nav` + `ol`, every segment clickable; Backspace / `Alt+↑` goes up. — R-4.1, R-4.2
- [ ] **3.6 `<ViewHeader>`.** Level name and purpose; for L3, pattern, central class, role tag and confidence. — R-1.2, R-7.1
- [ ] **3.7 `<DiagramView>` + `<DiagramCanvas>` base layer.** Mount the SVG once (memoised per id) and fit it to the pane. — R-5.1, C-2, §7.4
  - Done when: L0, L1 and every L3 diagram display.

## Phase 4 — Pan/zoom and hotspots (≈ 1.5 h)

- [ ] **4.1 `usePanZoom`.** Wheel/pinch zoom anchored at the pointer, clamped to 0.1–8. — R-5, R-16.3, §7.6
  - Drag to pan; a click passes through under 4 px of movement.
  - Keys `+ - 0 1` and the arrows; refit on `ResizeObserver`.
  - Non-passive wheel listener.
- [ ] **4.2 `<ZoomControls>`.** Radix `Toolbar` with −, percentage, +, fit. — R-5.2, §7.3
- [ ] **4.3 Overlay layer and `<Hotspot>`.** — R-3.1, R-3.4, R-3.5, R-16.1, §7.4
  - Geometry from `getBBox`, using both resolution paths.
  - Transparent rect plus a ⤵ badge, focusable, with `aria-label` and a Radix `Tooltip`.
  - Click, Enter or Space navigates.
- [ ] **4.4 L1 focus highlight.** Draw `focus` aliases from the route as `accent-soft` overlays. — R-3.1, §4.2
  - Done when: clicking `bbb-web` on L0 highlights its 8 packages.

## Phase 5 — L2, L3 index, L4 (≈ 1.5 h)

- [ ] **5.1 `<ModuleIndex>`.** Card grid; modules without findings are marked. — R-6.5, §7.9
- [ ] **5.2 `<ModuleCard>`, diagrams only.** A Radix `Accordion` per pattern; L3 links with role tag and central class. — R-6.1, R-6.2, §7.9
- [ ] **5.3 `<PatternIndex>`.** Grouped by pattern: presented first, rejected last. — R-7.4
- [ ] **5.4 Findings parser in `build-data.ts`.** Parse the `## Findings` and `## Rejected Candidates` tables and assign modules. — R-8.2, N-5, §8.3
  - Done when: every L3 diagram's row is found, or a warning names it.
- [ ] **5.5 `<EvidencePage>`.** — R-8.1, R-8.2, R-8.4, C-7, §7.10, §8.4
  - The `<FindingRow>` definition list.
  - The snippet through `<Markdown>` (`react-markdown` + `remark-gfm`), with relative repo links shown as text.
  - "No snippet" message when there is none.
  - Each section labelled with its source file.
- [ ] **5.6 "Evidence" action and findings-file link on L3.** — R-3.3, R-7.2

### MVP checkpoint
- [ ] **5.7** `make viewer` succeeds on a clean clone without `bbb-source/`. — R-14, C-6
- [ ] **5.8** JVM demo path, by mouse and by keyboard. — requirements §8
  - L0 → `bbb-web` → L1 → `bbb-common-web/src/main/java` → L2 → `Strategy: RecordingService` → L3 → Evidence → L4.
  - Backspace ×4 returns to L0.
- [ ] **5.9** Non-JVM demo path. — R-2.5
  - L0 → `html5 client` → L2 `bigbluebutton-html5` (L1 shown skipped) → `Observer: ObservableStorage` → L4.
- [ ] **5.10** `viewer/dist/index.html` opens from disk with the network off and a clean console. — C-3
- [ ] **5.11** Commit `viewer/dist/index.html`, the manifest and the sources.

## Phase 6 — Card counts and evidence extras (≈ 1 h)

- [ ] **6.1 Per-pattern counts on cards.** Confidence counts and the rejected count. — R-6.3
- [ ] **6.2 Finding rows without a diagram.** Show them as plain lines on cards; put unknown modules on an "Unassigned" card. — R-6.4, Q-3
- [ ] **6.3 "Presented Example" section on L4.** Render it in a Radix `Collapsible`, closed by default. — R-8.3, C-7
- [ ] **6.4 GitHub links.** `path:line` citations link to the pinned commit and open in a new tab. — R-8.5

## Phase 7 — Evidence side panel (≈ 45 min)

- [ ] **7.1 `<EvidencePanel>`.** A delegated click finds `data-source-line`, and the panel shows the evidence lines in a Radix `ScrollArea`, with links. — R-7.3, F-2, §7.8
  - Empty block → "No evidence comment above this element".

## Phase 8 — Find, presentation mode, accessibility (≈ 1 h)

- [ ] **8.1 `<FindDialog>` on `/`.** Radix `Dialog` with a listbox. — R-10, §7.3
  - Matches ids, central classes, patterns and modules.
  - Selecting a result opens it with the canonical path.
- [ ] **8.2 `<ShortcutsDialog>` on `?`.** Global key handling ignores inputs and open dialogs. — R-11, §7.7
- [ ] **8.3 Presentation mode.** — R-12, §12
  - `F` toggles fullscreen.
  - Radix portals must stay visible in fullscreen (`container` or `documentElement`).
  - `L` collapses the ladder.
  - Check legibility at 1280×720.
- [ ] **8.4 `<Announcer>`.** An `aria-live` region announces view changes. — R-16.2, R-16.3
  - Done when: focus rings are visible everywhere and `motion-safe` transitions are respected.

## Phase 9 — Skill, tests, records (≈ 45 min)

- [ ] **9.1 Vitest tests on the real repo files.** — N-3, N-5, §10
  - The findings-table parser.
  - The evidence and abbreviation parser.
  - Hotspot text matching.
- [ ] **9.2 Single-file assertion.** After `vite build`, only `dist/index.html` exists and it has no relative or remote `src`/`href`. — R-14.2, C-3
- [ ] **9.3 Create the skill.** Use `anthropic-skills:skill-creator` to create `.claude/skills/build-diagram-viewer/SKILL.md`. — R-15
  - It covers adding a diagram to the manifest, running `make viewer`, and reading the errors.
  - Its check is the reachability eval.
- [ ] **9.4 Record GIFs of both demo paths.** Use Claude in Chrome. — §10
- [ ] **9.5 Update the log.** Add a Diagram Index entry for `viewer/dist/index.html` and tick the viewer milestones in Current Status. — CLAUDE.md
- [ ] **9.6 Confirm nothing else changed.** Run `python3 scripts/lint_puml.py` and `check_citations.py` on the log; the output must match the earlier runs. — C-1

## Later (could)

- [ ] **10.1 L4 diagram thumbnail.** — R-8.6
- [ ] **10.2 Zoom in the URL hash.** Add the `&z=` suffix. — R-9 (S)
- [ ] **10.3 Module `.puml` diagrams.** They would replace generated cards; hotspots already target module ids. — R-6.6
- [ ] **10.4 Dark mode.** Diagrams sit on a white paper card. — R-17
- [ ] **10.5 Q-2: publish to GitHub Pages.** Only if the user decides to.
