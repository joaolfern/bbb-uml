# Handoff — 2026-12-08 23:15, viewer specs moved to a feature folder

Written by: session `50292aef-5976-437b-a40b-b152aa096455` (background job, claude-opus-5-5; account not stated), input `04`. Worktree `.claude/worktrees/viewer-specs`, branch `docs/viewer-specs`. Previous handoff: [2026-12-08_23-12_viewer-specs-react-stack.md](2026-12-08_23-12_viewer-specs-react-stack.md).

## Where things stand
- **User request:** put the specs folder inside a feature folder.
- **Move (`git mv`):** `specs/diagram-viewer/` → `features/diagram-viewer/specs/`. The files are now:
  - [features/diagram-viewer/specs/requirements.md](../../features/diagram-viewer/specs/requirements.md)
  - [features/diagram-viewer/specs/design.md](../../features/diagram-viewer/specs/design.md)

  Their content is unchanged, apart from one relative link to the final-week plan.
- **Links:**
  - The log's links are updated.
  - The two earlier handoffs (`2026-12-08_23-07_…` and `2026-12-08_23-12_…`) still point to `specs/diagram-viewer/`. They are left as written, because earlier handoffs are never edited. Use the paths above.
- **Assumption to confirm:** the app code stays at `viewer/`, as the design says. If the feature folder should also hold the code (e.g. `features/diagram-viewer/app/`), design §2 and §8.5 need their paths changed before the build starts.
- **Still pending from the user:**
  - Q-2: publish, or only commit `viewer/dist/index.html`?
  - accepting a deterministic build in place of the skill writing the HTML.

## How it ran (lessons)
- When moving files that handoffs link to, the old handoffs' links break by design. The newest handoff must state the new paths.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. Latest handoff: plans/handoffs/2026-12-08_23-15_viewer-specs-feature-folder.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working. Merge branch docs/viewer-specs into refactor if it is not merged yet.

Task: build the diagram viewer with React + Tailwind + Radix from features/diagram-viewer/specs/requirements.md and features/diagram-viewer/specs/design.md, following the design's implementation plan (§11) in order. Reach the MVP cut (steps 1–5, the two demo paths of requirements §8) before any S/C item.
- Scaffold viewer/ as in design §2 and §8.5 (Vite, React 19, Tailwind 4, radix-ui, vite-plugin-singlefile); commit package-lock.json and viewer/dist/index.html; git-ignore node_modules and src/generated.
- Write diagrams/viewer.json from design §4; use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml; run python3 scripts/lint_puml.py and check_citations.py on the log afterwards to confirm nothing changed.
- Test offline with Claude in Chrome (console clean), both demo paths by mouse and keyboard; record a GIF.
- Then create the skill build-diagram-viewer with anthropic-skills:skill-creator (R-15) and add the viewer to the log's Diagram Index.
Then write the handoff and commit.
```
