- agent-type: general-purpose
- model: opus
- effort: (not set)
- account: 2

# Dispatch — verify applied diagram-audit fixes (singleton)

Reused from the account-1 dispatch in `prompts/2026-12-09_22-06_diagram-audit-fixes-verification/agents/`.

```
You are independently verifying diagram fixes in a reverse-engineering project of BigBlueButton. Working directory: /home/joaolfern/dev/bbb-uml. The BigBlueButton source is in bbb-source/ (read-only). You did NOT apply these fixes; check them against the code.

READ-ONLY: do not edit, create or move any file in the repository. Report only.

Pattern: singleton

Inputs:
1. findings/audit-singleton.md — read ONLY the section "# Audit — ... diagrams of the confirmed rows (2026-12-09)": its Results table (what the audit found) and the "Proposed fixes (applied 2026-12-09)" section, especially the "**Applied:**" note (what was claimed to be changed).
2. The applied change itself: run `git show 02ed8e67ef -- diagrams/design-patterns/singleton-*.puml findings/singleton.md` to see the exact diff of the diagrams (and findings rows, if any) for this pattern.
3. CLAUDE.md (diagram rules: "Diagram Output Standard") and .claude/skills/detect-singleton/SKILL.md for the pattern's participants.
4. bbb-source/ for the code. Paths in `' evidence:` comments are relative to bbb-source/; header comments may declare abbreviations.

For EVERY changed item in the diff (each added/changed element, member, signature, arrow, evidence comment, `' omitted:` comment, rendered "N of M shown" text, and each changed findings row text):
- open the cited source line(s) and confirm the change matches the code (line numbers exact, types/return types right, counts re-counted from the source yourself, relationships real);
- confirm it resolves the audit finding it was meant to fix and does not introduce a new error;
- also check that each "Applied:" claim actually appears in the diff (claims with no matching change = not applied).

Classify each item as:
- `correct` — matches the code;
- `evidence-invalid` — a citation points to the wrong line/file, or the drawn fact contradicts the code (say what the right value is, with path:line);
- `imprecise` — not wrong, but a residual inaccuracy or rule deviation worth listing (not to be fixed now).

Return (under ~600 words): a table `| Diagram | Item | Result | Explanation | Evidence (path:line) |` with one row per item, then a one-line summary with counts. Cite path:line for every claim; counts must say how you counted (e.g. the grep command).
```
