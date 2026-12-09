# Handoff — 2026-12-09 00:08, viewer specs: in-app code viewer and language chips

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated). Branch `refactor`. Previous handoff: [2026-12-09_00-03_viewer-merged-architecture-level.md](2026-12-09_00-03_viewer-merged-architecture-level.md).

## Where things stand
- **User requests (2026-12-09), written into the specs:**
  - **Q-14 / R-22:** clicking a `path:line` citation opens an in-app code viewer (Radix `Dialog`, GitHub-style) instead of a new GitHub tab. "Open on GitHub ↗" stays inside the dialog.
    - Excerpts are the cited lines ±12, taken verbatim from `bbb-source/` at the pinned commit by a new `npm run excerpts`.
    - They are stored in a committed cache, `viewer/data/code-excerpts.json` (budget 800 KB). The normal build reads only the cache.
    - C-5 is relaxed for that one optional step. Prism does the highlighting at runtime (design §7.12, §8.6).
  - **Q-15 / R-23:** programming languages are shown as chips: the brand icon from `simple-icons` (CC0) plus the name in JetBrains Mono 600. The manifest gets `languages` per module, ordered by file counts (design §7.13, F-14).
    - "Custom font" was read as JetBrains Mono for language names. Correct this if a different font was meant.
- **Design canvas** https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8:
  - New board "3 · Design — code popup open" shows the real `MeetingService.java` lines 858–886, with :870 highlighted.
  - Language chips added to the module cards and to the Code-page snippet parts.
- **tasks.md:** new tasks 7.4–7.7 (excerpt cache, `<CodeDialog>`, wiring every citation, language chips). Phase 7 is now ≈ 2.25 h.
- The viewer is not built yet.

## How it ran (lessons)
- There are 1872 unique `path:line` citations across all findings, which is too many to bundle as whole files or highlighted HTML. Only the citations the viewer shows go into the cache, as plain text.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, BBB look, English UI; specs in requirements.md and design.md in the same folder; reference design canvas https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
- No handoff: before stopping, tick finished tasks in tasks.md, note any task left in progress, and commit.
```
