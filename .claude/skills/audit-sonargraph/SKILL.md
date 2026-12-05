---
name: audit-sonargraph
description: Use after a SonarGraph session to check one pattern's diagram and SonarGraph records against the screenshots. Takes a pattern evidence folder, e.g. /audit-sonargraph sonargraph/2026-10-27/patterns/factory-method-ValidationService.
---

Checks what SonarGraph showed against two things: the pattern's diagram and the session's records (manifest, findings section E, session plan). It reports problems; it never fixes them. Run it in a fresh session, not the one that wrote the manifest.

## Input
`$ARGUMENTS`: one folder `sonargraph/<date>/patterns/<pattern>-<Class>/`. From it, locate:
- the screenshots and `.tsv` files in the folder, and its `manifest.md`;
- `findings/<pattern>.md`: the SonarGraph checklist (items B, C, D) and section **E. Results**;
- `findings/sonargraph-session-<date>.md`: the session plan (section 2.x for this pattern, and the section 5 row);
- `diagrams/design-patterns/<pattern>-<Class>.puml`;
- `sonargraph/README.md` (naming) and the diagram rules in CLAUDE.md.

## Matching rules (use in every step)
- SonarGraph counts dependencies per file. Map each diagram class to its file using its `' evidence:` comment. Nested classes belong to their enclosing file.
- A Scala `object` may appear as `Name$`: treat `Name` and `Name$` as the same element.
- Check the FQN when two files share a name (e.g. the homonyms listed in the checklist's D items).
- Only Core-JVM rows count. External rows (`External [Java]`) are ignored unless the diagram draws that external element.
- The model contains main sources only. Test code, Spring XML and other non-code files are out of SonarGraph's scope.
- A table is **complete** when its transcribed rows equal the count in its header (`Incoming - To [N elements]`). Only a complete table, or a graph with no filter, can show that an edge is absent.
- Edge kinds: `Extends` = generalization, `Implements` = realization, `New` = «create». `Aggregated` hides the kinds: the kind is then unconfirmed, unless an expanded row or a graph with the New filter shows it.

## Step 1: Transcription (blind)
For each dependency-table screenshot (`deps-in`, `deps-out`, `deps-in-out`) with no `.tsv` next to it, launch a fresh subagent. Give it only the image paths (all `-1`, `-2` parts of one table together). Do not give it the manifest, the diagram, the checklist, or what the table is expected to show.

Instruct it to:
1. Transcribe every row of the Incoming and Outgoing panes: `pane`, `from`, `dependency type`, `to`, `scope`, `count`. Skip the Internal pane.
2. Merge the parts of one table and remove rows that appear in two parts.
3. Report the header count of each pane and the number of rows transcribed.

Write each result to `<same name>.tsv` next to the images. For each graph screenshot, list in the audit file the nodes and the edges that touch the central element, as read from the image.

Record in the audit file, per table: rows transcribed, header count, complete or not. An incomplete table can confirm edges but cannot show absence.

## Step 2: Diagram against SonarGraph
**2a. Every arrow on the diagram.** For each arrow in the `.puml`, give one result:
- `confirmed`: the edge is in a table or graph, and the kind matches or is not part of the claim.
- `kind-not-shown`: the edge exists, but the evidence cannot show its kind (e.g. `Aggregated`).
- `kind-mismatch`: the evidence shows a different kind (e.g. drawn as «create», no `New`).
- `missing`: a complete table of the source or the target file shows no such edge.
- `not-verifiable`: no table or graph covers either end.
- `out-of-scope`: an end is test code, XML or an element SonarGraph does not model.

**2b. Every SonarGraph edge the diagram does not draw.** For each Core-JVM edge in the evidence that touches a class on the diagram, but is not drawn:
- `should-draw`: the other end is a pattern participant or client as defined in CLAUDE.md and the detection skill, or both ends are on the diagram with no arrow between them.
- `covered`: both ends are on the diagram and an arrow already connects them (one arrow per pair). Name the arrow that covers it. Do not propose a new arrow.
- `omitted-ok`: the other end is not a participant or client. Open the source and give the reason with `path:line` (e.g. "never calls the factory method").
- `unclear`: you cannot decide from the code. Say what is missing.

## Step 3: Records against SonarGraph
**3a. Manifest rows.** For each manifest row, give one result:
- `holds`: the cited file exists, it shows what the row claims, and the outcome follows the rules below.
- `outcome-wrong`: the evidence supports a different outcome.
- `evidence-invalid`: the file is missing or does not show the claim.
- `overclaim`: the row claims more than the evidence can show (an edge kind from a plain graph; absence from an incomplete table or a filtered graph; a result from source code presented as a SonarGraph result).
- `now-checkable`: a "not checked" item that a screenshot in the folder now covers. Give the outcome it would get.

Outcome rules:
- Present item: edge found → convergent; absent from complete evidence → divergent; only part of it covered → partially checked; not covered → not checked.
- Absent item: no edge in complete evidence → convergent; edge found → divergent.
- Ignore item: shows up as predicted → expected exception; does not show up → record it, it is not a divergence.
- Edge in no checklist item → unlisted. It is divergent only if it contradicts the pattern (e.g. a client reaching a concrete product or a subsystem class directly); otherwise record it as "unlisted, no effect" with the reason.

**3b. Consistency.** Check that the outcomes and counts in `findings/<pattern>.md` section E and in the session plan's section 5 row match the manifest. List every mismatch.

## Step 4: Check your own results
Before writing, re-open at least one cited image row or source line for every result other than `confirmed` and `holds`.

## Step 5: Output
Write `findings/audit-sonargraph-<pattern>.md`:
- Date, input folder, files read.
- Transcription table: `| File | Pane | Header count | Rows | Complete |`.
- Diagram table: `| Arrow or edge | Result | Evidence | Explanation |` (2a rows, then 2b rows).
- Records table: `| Manifest row / item | Result | Evidence | Explanation |`, then the 3b mismatches.
- Summary line, e.g. `Diagram: 18 confirmed, 2 kind-not-shown, 1 should-draw, 0 missing. Records: 9 holds, 1 overclaim, 3 now-checkable, 1 mismatch.`
- Proposed changes: a numbered list of what should change in the diagram, the manifest, section E and the session plan. Do not apply them.

Add the summary line and a link to the audit file to the pattern's line in the log's Patterns Summary.

## Rules
- Write only: the audit file, the `.tsv` transcriptions, and the log line. Never edit the diagram, the manifest, the findings files or the session plan. The user decides what to change.
- Never transcribe with knowledge of the expected result (Step 1).
- Saving dispatch prompts under `prompts/<session>/agents/` is required and does not violate independence.
- Do not commit.
- Tell the user to run the skill for the next pattern folder in a fresh session.
