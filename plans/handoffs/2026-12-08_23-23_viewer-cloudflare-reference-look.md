# Handoff — 2026-12-08 23:23, viewer specs: Cloudflare hosting and reference look

Written by: session `50292aef-5976-437b-a40b-b152aa096455` (background job, claude-opus-5-5; account not stated), input `07`. Branch `docs/viewer-specs`, merged into `refactor` in the main checkout. Previous handoff: [2026-12-08_23-17_viewer-tasks.md](2026-12-08_23-17_viewer-tasks.md).

## Where things stand
- **User answers (input 07), as interpreted:**
  - "view": the app code stays in `viewer/` (Q-4). If "view" meant a folder literally named `view/`, rename it in design §2 and §8.5.
  - The site is **published on Cloudflare Pages** (Q-2, new R-18, design §14).
  - The deterministic build is accepted, **"but it should aim for a result with similarities"**. Interpreted as similarity to the reference viewer, konraddzbik/architecture-diagram-skill (Q-5, new R-19, design §9).
- **Reference read 2026-12-08** (`assets/template.html`, `assets/css-tokens.css`, LICENSE "Copyright (c) 2026 Konrad Dzbik", MIT).
  - Design §9 now uses its light palette, radii and shadows as Tailwind `@theme` tokens, and its typefaces (Space Grotesk + JetBrains Mono, bundled via `@fontsource`, no Google Fonts).
  - It maps each of the reference's elements to a viewer component: eyebrow, gradient h1, flow-tab-style ladder rungs, canvas card with 48 px grid, sticky `aside` panel, chips, `kbd` hint line, node-style module cards.
- **Cloudflare (design §14):**
  - Git integration serving the committed `viewer/dist/`, with no build on Cloudflare.
  - Production branch `refactor` for now; proposed project `bbb-uml-viewer`.
  - Fallback: `npx wrangler@4 pages deploy`.
  - Creating the project needs the user's account (task 6.1).
- **Fix found while specifying deployment:** the SVG freshness check compared mtimes, which a fresh clone resets. It now uses git commit times for unmodified files (R-14.5, design §8.1, task 2.2).
- **[tasks.md](../../features/diagram-viewer/specs/tasks.md):** the reference look is built into phases 1, 3, 4, 5 and 8. The new phase 6 (publish) comes right after the MVP, followed by a similarity check (9.5). The phases are now 1–10, plus "Later".
- Nothing about findings or diagrams changed.

## How it ran (lessons)
- Short answers to several open questions need an explicit mapping (which answer to which question). State the interpretation in the specs and the handoff so it can be corrected.

## Next session prompts

### Build the viewer (any account with quota; Wed 12-09)
```
This is account <N>. Latest handoff: plans/handoffs/2026-12-08_23-23_viewer-cloudflare-reference-look.md. First run git fetch and git log HEAD..origin/refactor; if refactor moved, pull before working.

Task: build the diagram viewer by working through features/diagram-viewer/specs/tasks.md in order (React + Tailwind + Radix, look similar to the konraddzbik/architecture-diagram-skill reference; specs in requirements.md and design.md in the same folder). Tick each task as it completes. Make the MVP checkpoint (5.7–5.11) pass before phase 6; at phase 6 ask me to create the Cloudflare Pages project (task 6.1) and continue with phase 7 while waiting.
- Use the defaults of requirements §9 for any open question I have not answered.
- Do not modify any .puml or anything in bbb-source/.
Then write the handoff and commit.
```
