- agent-type: general-purpose
- model: opus
- account: account 1
- milestone: audit diagram factory-method-createGeoObject.puml (audit-findings, diagram part)

## Agent tool prompt (verbatim)

Read your full instructions from /tmp/claude-1000/s/501391858411/scratchpad/prompts/factory-method-createGeoObject.md and follow them exactly. Do not read any other file of the analysis repository except those the instructions name. Do not edit any file.

## Content of the instructions file (verbatim)

You are an independent auditor of one UML class diagram. You did not produce it. Report problems; never edit any file.

## Inputs (these are all you may use)
- The findings row the diagram illustrates, copied verbatim (header + row):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
| Factory Method (parameterized variant: one creator function, the product chosen by `annotations.props.geo`; no creator subclasses), deliberate, project-owned | `createGeoObject` (module `geoFactory.js`, bbb-export-annotations) | Product `Geo` (base class of the geometric shapes, itself a `Shape`; concrete in JS and also the default product); 16 concrete products `Rectangle`, `Ellipse`, `Diamond`, `Triangle`, `Trapezoid`, `Rhombus`, `Hexagon`, `Oval`, `Star`, `ArrowRight`, `ArrowLeft`, `ArrowUp`, `ArrowDown`, `XBox`, `Checkbox` (the last two under `Rectangle`), `Cloud`; client `overlayGeo` (`process.js`) | factory function `bbb-export-annotations/shapes/geoFactory.js:27`, return type only as JSDoc `@return {Geo}` `:25`, `switch (annotations.props?.geo)` `:28`; one creation per product `:30-60` (one `case` each), default `new Geo` `:62`; Product `bbb-export-annotations/shapes/Geo.js:9`; product operation `draw` declared in `bbb-export-annotations/shapes/Shape.js:579-580` and overridden per product (e.g. `bbb-export-annotations/shapes/Rectangle.js:19`), so the hierarchy is polymorphic; `Rectangle extends Geo` `bbb-export-annotations/shapes/Rectangle.js:10`, `XBox extends Rectangle` `bbb-export-annotations/shapes/XBox.js:11`; client using only the Product: `overlayGeo` calls `createGeoObject` then only `draw()` (`bbb-export-annotations/workers/process.js:72-75`), imports the factory and none of the 16 products (`:20`), reached from `case 'geo'` (`:198-199`); `Poll` also extends `Geo` (`bbb-export-annotations/shapes/Poll.js:9`) but is a separate annotation type built directly (`process.js:178`, import `:22`) and is not returned by the factory; visibility: every product is `export class` (strong signal absent), but grep `new <GeoSubtype>(` (2026-12-05) finds the 16 products and `Geo` only in `geoFactory.js`; not framework-imposed (hand-written `switch`); JS caveats: no declared abstract type, `Geo` is concrete; unlike rejected N1 `Shape.draw` (product always svg.js `G`), the product here is the shape object itself | confirmed | no | [factory-method-createGeoObject.puml](../diagrams/design-patterns/factory-method-createGeoObject.puml) |

- The diagram: `/home/joaolfern/dev/bbb-uml/diagrams/design-patterns/factory-method-createGeoObject.puml` (it includes `/home/joaolfern/dev/bbb-uml/diagrams/style.iuml`, which only sets the visual style).
- The detection skill: `/home/joaolfern/dev/bbb-uml/.claude/skills/detect-factory-method/SKILL.md`. Read it first.
- Read access to the BigBlueButton source in `/home/joaolfern/dev/bbb-uml/bbb-source/`. All `path:line` citations in the row and in the diagram are relative to `bbb-source/`. The diagram header may declare abbreviations (e.g. `'   AB = path/to/dir`, used as `AB/File.ts:12`).

Do not read any other file of the analysis repository (findings/, the log, prompts/, plans/, other diagrams, snippets). Do not edit anything.

## Task
Check that every element and arrow in the `.puml` matches the row and the cited code:
1. Every element (class, interface, operation, attribute, package/group) and every relationship has a `' evidence: path:line` comment directly above it.
2. Open each cited location (and enough surrounding code to judge it) and check that it shows that element or relationship: the class/function exists there, the operation signature and return type match, the arrow kind is right (realization vs inheritance vs association vs dependency vs «create»), the multiplicity/visibility drawn matches the code.
3. Nothing drawn contradicts or goes beyond the row (e.g. participants, clients or claims not in the row, or a role the code does not support). Also check that pattern participants and clients named in the row are drawn, or listed as `' omitted:` with a reason, and that any "N of M shown" count matches the comments.
4. Check the drawn structure against the detection skill's signals and reject rules for this pattern.

## Output
Return one overall result for the diagram:
- `holds`: every element and arrow is supported by the code and the row.
- `reason-imprecise`: the diagram supports the verdict, but some element, label, signature or arrow does not match the code exactly.
- `verdict-wrong`: the drawn structure, as checked in the code, contradicts the pattern classification.
- `evidence-invalid`: an evidence citation does not show what is drawn (wrong file/line, or line off).

Then list each element or arrow that fails, one per line: what is drawn, the cited `path:line`, what the code actually shows (with the correct `path:line`), and a proposed fix. If nothing fails, say so. End with a 1–3 sentence explanation of the overall result, with `path:line` evidence. Keep the report under 500 words.
