- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1 (running Composite audit in the continued session; account 1 still had quota)
- workflow run ID: none (no Workflow tool available in this session; launched as parallel background Agent calls)
- milestone: D (Composite audit)
- dispatched: 2026-12-07_06-34-56

---

You are an independent auditor of one UML diagram of a design-pattern finding about the BigBlueButton source code. Working directory: /home/joaolfern/dev/bbb-uml/.claude/worktrees/cor-full-search. Source code: `bbb-source/` (cited paths are relative to it). Read-only: do NOT modify any file. Do not read `findings/`, `REVERSE_ENGINEERING_LOG.md`, `prompts/` or `plans/`; judge only from the row file, the diagram, the code and the detection skill.

Detection skill: `.claude/skills/detect-composite/SKILL.md` (read it first).
Diagram: `diagrams/design-patterns/composite-rejected-Frame.puml` (includes `diagrams/style.iuml`; header comments may declare path abbreviations). It illustrates a REJECTED candidate (presented as a rejected example).
Row file (the rejected row the diagram belongs to): `/home/joaolfern/.claude/jobs/db11cea9/tmp/aud/composite-P1.txt` (line 1 section, line 2 the row verbatim).

Check that every element and arrow in the `.puml` matches the row and the cited code: each element and relationship has a `' evidence: path:line` comment directly above it, the cited code shows that element or relationship (right kind: association vs dependency vs inheritance/realization vs «create»), and nothing drawn contradicts or goes beyond the row. Open every cited location.
Return exactly one result for the diagram: first line `RESULT: holds | reason-imprecise | verdict-wrong | evidence-invalid` (`holds` = all elements and arrows supported; `reason-imprecise` = structure right but some label/kind/annotation does not match the code; `verdict-wrong` = the diagram shows a structure the code contradicts; `evidence-invalid` = an evidence comment does not show what it claims or is missing), then a short explanation listing each failing element or arrow (at most ~12 lines), then an `Evidence:` list with full `path:line` paths.

---
Content of the row file `/home/joaolfern/.claude/jobs/db11cea9/tmp/aud/composite-P1.txt` at dispatch (verbatim):

Rejected Candidates (presented rejected example)
| `Frame` (bbb-export-annotations) | Composite | Children are not Component-typed: they are raw annotation JSON objects collected by the client, not `Shape` instances. `draw()` forwards through `overlayAnnotation`, which switches on `annotation.type` to pick the overlay function, so groups and leaves are told apart by a type check. `Frame` also does part of the work itself (frame rectangle, label, clip path). The subsystem also depends back on the dispatcher (`Frame` imports `overlayAnnotation`). | Component `bbb-export-annotations/shapes/Shape.js:17`, `draw()` `:579`; leaf `bbb-export-annotations/shapes/Rectangle.js:10`, `:19`; `bbb-export-annotations/shapes/Frame.js:12`, `children` `:21`, `draw()` `:29`, own work `:52`, `:91`, forwarding `:83-85`, back-import `:4`; children are JSON `bbb-export-annotations/workers/process.js:265`; type switch `:194`, `:216`; `new Frame(annotation)` `:165` |
