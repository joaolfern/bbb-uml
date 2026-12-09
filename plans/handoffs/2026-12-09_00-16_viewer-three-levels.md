# Handoff — 2026-12-09 00:16, viewer specs: three levels and level icons

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated). Branch `refactor`. Previous handoff: [2026-12-09_00-08_viewer-code-dialog-language-chips.md](2026-12-09_00-08_viewer-code-dialog-language-chips.md).

## Where things stand
- **User decisions (2026-12-09), written into the specs:**
  - **Q-16:** no Module level. There are three levels: Architecture → Design → Code.
    - The module cards become the Design index's default "By module" grouping, with a module filter; "By pattern" is the other grouping (R-6).
    - Architecture links (subsystem panel, Code layers source roots) open the Design index filtered to the module.
  - **Q-17:** the level badges use icons instead of numbers: connected nodes (Architecture), two linked class boxes (Design), `</>` (Code). They are inline stroke SVGs (R-2.3, design §7.2).
- **Open, Q-18 (proposal only):** sequence diagrams are not a new level.
  - Pattern sequences would be a "Behaviour" tab on Design.
  - System message scenarios would be a "Scenarios" tab on Architecture (task 11.6).
  - Both need new `.puml` files and a CLAUDE.md naming rule. Nothing has been drawn.
- **Design canvas** https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8 has 6 boards: 2 Architecture tabs, the Design index (by module, filtered to `bbb-common-web`), the Design diagram, the code popup, and Code. The Module board was removed.
- The viewer is not built yet.

## How it ran (lessons)
- Level-model changes ripple through every spec section (hash routes, manifest ids, reachability, demo paths). Grep for the old level names after each change.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, BBB look, English UI; specs in requirements.md and design.md in the same folder; reference design canvas https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
- No handoff: before stopping, tick finished tasks in tasks.md, note any task left in progress, and commit.
```
