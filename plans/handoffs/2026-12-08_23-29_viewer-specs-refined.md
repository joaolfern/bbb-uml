# Handoff — 2026-12-08 23:29, viewer specs refined

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated), input `01`. Branch `refactor`. Previous handoff: [2026-12-08_23-23_viewer-cloudflare-reference-look.md](2026-12-08_23-23_viewer-cloudflare-reference-look.md).

## Where things stand
- Specs reviewed against the project context. Four questions were put to the user and answered (requirements §9, Q-6–Q-9):
  - **Q-6, visibility.** The GitHub repo is **private** (`gh repo view`). The spec had wrongly said the site only shows what is "already public". The user chose a **public** `*.pages.dev` site (R-18.7).
  - **Q-7, where to build.** Committing `viewer/dist/index.html` is **kept**. Consequences written into the specs:
    - The footer shows the **content commit** (last commit touching an input, plus "+ local changes"), not HEAD. HEAD can't be shown because the bundle is committed after it is built; the old task 6.3 could never pass.
    - No build timestamp, so rebuilds are byte-identical (R-14.3, R-14.4).
    - `.gitattributes` marks the bundle `binary`; on a conflict, rebuild instead of merging.
  - **Q-8, role in the class.** The first half is slides, the **second half a live walk-through in the viewer**. Presentation mode core (`F` fullscreen, portal container, 1280×720 legibility) moves into the MVP (new task 5.7a), and a rehearsal is added (5.10a, R-12.4).
  - **Q-9, UI language.** UI text is **English** (C-11).
- Refinements made without asking:
  - **SVG freshness by content.** Every rendered SVG embeds `<?plantuml-src …?>` (verified by decoding it for `strategy-RecordingService`, F-11). The git-commit-time comparison is replaced by decode-and-compare. Limitation: `style.iuml` changes are not detected, and `make render` covers them.
  - **C-5.** The viewer never reads `bbb-source/`.
  - **R-6.4.** Rows without a diagram are folded under a count line, because Singleton alone has ~28 rows.
  - New decision and risk rows were added in design §12–13.
- Nothing about findings or diagrams changed. The viewer is not built yet.

## How it ran (lessons)
- Check repo facts (visibility, what SVGs already embed) before writing claims about them into specs; two spec claims (public repo, footer = pushed commit) were wrong for that reason.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. Latest handoff: plans/handoffs/2026-12-08_23-29_viewer-specs-refined.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, look similar to the konraddzbik/architecture-diagram-skill reference, English UI; specs in requirements.md and design.md in the same folder). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
Then write the handoff and commit.
```
