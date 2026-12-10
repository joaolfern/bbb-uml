---
name: find-pattern-example
description: Targeted mode. Use when the user wants one good, confirmed example of a design pattern instead of a full inventory. Takes the pattern name as argument, e.g. /find-pattern-example adapter.
---

Goal: find ONE confirmed example of the pattern `$ARGUMENTS`, as cheaply as possible, with enough evidence to present it.

Before starting, read `.claude/skills/detect-$ARGUMENTS/SKILL.md`. It defines the pattern, its signals, reject rules, evidence, snippet and confidence levels. This skill only defines how to search.

1. Screening (cheap, no deep reading):
   - Build a ranked list of up to 8 candidates.
   - Sources, in this order: rows in other `findings/*.md` files that look like this pattern (e.g. rejected as another pattern for a reason that fits this one); names that suggest the pattern; code structures that match the detect skill's signals.
   - Rank higher: classes central to the system (meetings, users, audio, recording, messaging) and project code. Rank lower: tests, generated code, third-party code.

2. Verification:
   - Check candidates in rank order against the detect skill.
   - Stop as soon as one is confirmed. Do not verify the rest.

3. Record in `findings/$ARGUMENTS.md` with the standard structure:
   - Presented Example: the confirmed candidate.
   - Findings table: one candidate per row.
   - Rejected Candidates: every candidate verified and rejected, with the reason.
   - Screening list: the candidates not verified, marked as unverified. They are not findings.

4. For every confirmed row (the example and any other row classified `confirmed`):
   - diagram `diagrams/design-patterns/$ARGUMENTS-<ClassName>.puml`, following CLAUDE.md, linked from the row's Diagram cell.
   For every finding row (any confidence) and for a presented rejection:
   - snippet `findings/snippets/<diagram-id>.md` (rows with a diagram) or `findings/snippets/$ARGUMENTS-<ClassName>.md`, following the detect skill's Snippet section and CLAUDE.md, Code Snippets; check it with `scripts/check_snippets.py`.

5. Finish:
   - Run `scripts/check_citations.py` and `scripts/lint_puml.py`, and fix what they report.
   - Update the log.
   - Do not commit.
   - Tell the user to run `/audit-findings findings/$ARGUMENTS.md` in a fresh session.

If no candidate is confirmed after verifying all 8, stop. Report the best probable candidate and what it is missing. Do not widen the search without asking the user.
