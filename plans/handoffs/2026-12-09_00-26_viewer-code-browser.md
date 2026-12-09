# Handoff — 2026-12-09 00:26, viewer specs: Code level as code browser

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated). Branch `refactor`. Previous handoff: [2026-12-09_00-16_viewer-three-levels.md](2026-12-09_00-16_viewer-three-levels.md).

## Where things stand
- **User decision (2026-12-09), Q-19:** the code dialog over Design was rejected ("this content belongs to the code layer"). I drew three Code-level alternatives (A code browser, B walkthrough, C code cards). The user chose **A with B's step cards**: simpler, no right-hand panel, and a small diagram preview that is always visible.
- **Written into the specs:**
  - R-8 (Code page): steps come from the snippet parts, split verbatim at the first colon; a step list on the left and one GitHub-style code view; a diagram preview at the top right with the current step's class outlined; finding row and Presented Example in closed drawers; an "Other evidence" step.
  - R-8.8: the MVP shows the snippet's own code until the excerpt cache exists.
  - R-22: citations elsewhere navigate to `#/code/<diagram>?cite=…`.
  - Design §7.10 and §7.12; tasks 5.5, 7.5, 7.6.
- **Design canvas** https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8:
  - New board "3 · Code — Strategy: RecordingService, step 3 of 6", built from real `MeetingService.java` 820–846.
  - The popup and the three alternative boards are removed (they remain in the canvas version history).
  - Design-panel citations now link to Code.
- Still open: Q-18 (sequence diagrams). The viewer is not built yet.

## How it ran (lessons)
- Drawing alternatives on the canvas and letting the user pick or mix worked faster than describing options in text.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, BBB look, English UI; specs in requirements.md and design.md in the same folder; reference design canvas https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
- No handoff: before stopping, tick finished tasks in tasks.md, note any task left in progress, and commit.
```
