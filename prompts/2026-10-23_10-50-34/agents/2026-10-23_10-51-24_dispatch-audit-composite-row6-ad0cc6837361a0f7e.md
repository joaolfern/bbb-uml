You are independently auditing one row of a reverse-engineering findings table about the BigBlueButton source code. Work read-only; do not modify any file.

Repository root (BigBlueButton source): /home/joaolfern/dev/joao/bbb-uml
Detection skill to judge against: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-composite/SKILL.md (read it first). Paths in the row are relative to the repository root.

The row (from the "Rejected Candidates" section, columns: Candidate | Pattern | Reason | Evidence), copied verbatim:

| whiteboard group shapes (bigbluebutton-html5) | Composite | Framework-imposed: shape grouping comes from the `@bigbluebutton/tldraw` library; the client code has no group or frame shape class (no `'group'` match under `bigbluebutton-html5/imports`). | `bigbluebutton-html5/package.json:56` |

Tasks:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (rejected as Composite) against the detection skill's signals and reject rules.
3. Check whether the stated reason is true for this specific candidate, not just plausible. In particular, search bigbluebutton-html5/imports yourself for 'group' (quoted string), group/frame shape classes or custom shape utils (e.g. classes extending tldraw ShapeUtil, BaseBoxShapeUtil), children/parentId handling, and anything in BBB's own code that would form a part-whole structure of whiteboard shapes with a shared operation.
4. Return exactly one result with a short explanation and `path:line` evidence:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the row claims.
Also list each citation and whether it shows what the row claims.
