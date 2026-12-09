# Handoff — 2026-12-08 23:33, viewer sessions exempt from handoffs

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated), input `02`. Branch `refactor`. Previous handoff: [2026-12-08_23-29_viewer-specs-refined.md](2026-12-08_23-29_viewer-specs-refined.md).

## Where things stand
- User request: drop the handoff workflow for viewer building. CLAUDE.md (Session Handoff) now exempts sessions that work through `features/diagram-viewer/specs/tasks.md`; their state is the ticked boxes and one-line notes in `tasks.md`, and they still commit. Task 6.4 and design §14.4 no longer mention the handoff.
- Supersedes the next-session prompt of the previous handoff (it ended with "Then write the handoff and commit").

## How it ran (lessons)
- None.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, look similar to the konraddzbik/architecture-diagram-skill reference, English UI; specs in requirements.md and design.md in the same folder). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
- No handoff: before stopping, tick finished tasks in tasks.md, note any task left in progress, and commit.
```
