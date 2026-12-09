# Handoff — 2026-12-08 23:12, viewer specs revised for React + Tailwind + Radix

Written by: session `50292aef-5976-437b-a40b-b152aa096455` (background job, claude-opus-5-5; account not stated), inputs `02`–`03` (same session as the previous handoff). Worktree `.claude/worktrees/viewer-specs`, branch `docs/viewer-specs`. Previous handoff: [2026-12-08_23-07_diagram-viewer-specs.md](2026-12-08_23-07_diagram-viewer-specs.md) (commit `dcabcb979c`).

## Where things stand
- **User decisions, 2026-12-08:**
  - the viewer **must use React, Tailwind and Radix** (new requirement C-10);
  - Q-1 answered "the default": the L0 components `bbb-web`, `akka-apps` and `akka-fsesl` open L1 with their packages highlighted.
- **[requirements.md](../../specs/diagram-viewer/requirements.md) changed:**
  - C-4: the viewer now has its own Node toolchain, with the lockfile committed.
  - C-10 added.
  - N-3: TypeScript, with types shared between the generator and the app.
  - R-14: `make viewer` runs `npm ci` and the Vite build, writing `viewer/dist/index.html`.
  - Q-1 is marked as decided.
- **[design.md](../../specs/diagram-viewer/design.md) rewritten, except §4–6** (navigation, manifest, URL hash):
  - **Generator:** `viewer/scripts/build-data.ts` (tsx) writes `src/generated/data.json`. Vite with `vite-plugin-singlefile` bundles it into one offline file.
  - **Radix:** the primitives are mapped to widgets in §7.3.
  - **SVG display:** the PlantUML SVG is mounted once and left untouched. A React overlay `<svg>` on top holds the hotspots.
  - **Pan/zoom:** a hand-written `usePanZoom` hook.
  - **Markdown:** `react-markdown` + `remark-gfm` replace the hand-made renderer.
  - **Styling:** tokens go in Tailwind's `@theme`.
  - **Also new:** tests (`tsc`, Vitest parsers, a single-file assertion), a 9-step plan with the MVP cut after step 5, and new risks (Radix portals in fullscreen, `npm ci` needs network).
- **Package versions checked with `npm view` on 2026-12-08** (design F-7): react 19.3, tailwindcss 4.3, radix-ui 1.8, vite 8.4, vite-plugin-singlefile 2.3.
- **Still pending from the user:**
  - Q-2: publish to GitHub Pages, or only commit `viewer/dist/index.html`?
  - accepting a deterministic build in place of the skill writing the HTML itself.
- No findings or diagrams changed; nothing to audit.

## How it ran (lessons)
- The stack change made the old C-4 and N-3 and the Python generator obsolete. Only §4–6 of the design were independent of the stack and kept. When a mandated technology changes, scan the constraints, the decisions table and the build requirement together.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. Latest handoff: plans/handoffs/2026-12-08_23-12_viewer-specs-react-stack.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working. Merge branch docs/viewer-specs into refactor if it is not merged yet.

Task: build the diagram viewer with React + Tailwind + Radix from specs/diagram-viewer/requirements.md and specs/diagram-viewer/design.md, following the design's implementation plan (§11) in order. Reach the MVP cut (steps 1–5, the two demo paths of requirements §8) before any S/C item.
- Scaffold viewer/ as in design §2 and §8.5 (Vite, React 19, Tailwind 4, radix-ui, vite-plugin-singlefile); commit package-lock.json and viewer/dist/index.html; git-ignore node_modules and src/generated.
- Write diagrams/viewer.json from design §4; use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml; run python3 scripts/lint_puml.py and check_citations.py on the log afterwards to confirm nothing changed.
- Test offline with Claude in Chrome (console clean), both demo paths by mouse and keyboard; record a GIF.
- Then create the skill build-diagram-viewer with anthropic-skills:skill-creator (R-15) and add the viewer to the log's Diagram Index.
Then write the handoff and commit.
```
