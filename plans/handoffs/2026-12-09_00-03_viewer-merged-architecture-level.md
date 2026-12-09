# Handoff — 2026-12-09 00:03, viewer specs: merged Architecture level, BBB look

Written by: session `91d025f8-f3aa-4dc3-a132-7be9c5cd39e0` (claude-opus-5-5; account not stated). Branch `refactor`. Previous handoff: [2026-12-08_23-33_viewer-no-handoff.md](2026-12-08_23-33_viewer-no-handoff.md).

## Where things stand
- **Reference design canvas** "Diagram viewer pages": https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8 (private to the user). It has 5 pages: Architecture › Communication (with `to-akka-apps-redis-channel` selected), Architecture › Code layers (with `bbb-web` selected), Module (`bbb-common-web`), Design (Strategy: RecordingService), Code.
  - It uses the real rendered SVGs and the BBB logo from `bbb-source/docs/static/img/logo.svg`.
  - Card counts come from a quick scan of the findings tables (approximate). Hotspot positions come from SVG coordinates.
- **User decisions 2026-12-09, written into the specs (requirements §9, Q-10 to Q-13):**
  - **Q-10:** System and Architecture are merged into one **Architecture** level with two tabs:
    - **Communication:** select a channel or a subsystem to highlight its arrows; one filter per connection kind (R-20).
    - **Code layers:** the selection carries over (R-21).
  - Four levels: Architecture → Module → Design → Code. No skipped rungs. No "L" codes in the UI.
  - **Q-11:** the last level is renamed **Code** (was Evidence).
  - **Q-12:** "Module" is kept, explained as "code module".
  - **Q-13:** the BBB look replaces the reference-viewer similarity: navy `#283274`, blue `#0F70D7`, no gradients, a topbar with the logo (R-19, design §9).
- **Design facts verified:**
  - F-13: 42 links in `view-system-pubsub.svg`, each with its `.puml` line and label. `to-akka-apps` has 5 publishers and 1 subscriber.
  - The overlay redraws arrows from the SVG paths and cuts the selected nodes out of the fade layer (§7.11).
- **tasks.md:** new tasks 1.4 (topbar and logo), 2.5a (communication graph), 4.4–4.7 (Code layers focus, selection, side panel, kind filter), 11.6 (message tour, later). Demo paths rewritten.
- Not done: the message tour (needs per-step source evidence). The viewer is not built yet.

## How it ran (lessons)
- The design canvas was generated from Python helpers in the session scratchpad. The canvas itself is the reference, so the build should copy its look, not those scripts.
- The Stop hook renamed this session's prompt folder mid-session (`_untitled` → `2026-12-08_23-24_viewer-app-specs-refinement`). Look up the folder by session id before using its path.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, BBB look, English UI; specs in requirements.md and design.md in the same folder; reference design canvas https://claude.ai/artifact/Np9JLbqAd2Vd1cWxYKxri8). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11, including the presentation-mode rehearsal 5.10a) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
- No handoff: before stopping, tick finished tasks in tasks.md, note any task left in progress, and commit.
```
