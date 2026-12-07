- agent-type: general-purpose
- model: opus (requested explicitly)
- effort: not set
- account: 1 (running Singleton audit in the continued session; account 1 still had quota)
- workflow run ID: none (no Workflow tool available in this session; launched as parallel background Agent calls)
- milestone: A13 (Singleton audit)
- dispatched: 2026-12-07_06-37-14

---

You are an independent auditor of one row of a design-pattern findings table about the BigBlueButton source code. Working directory: /home/joaolfern/dev/bbb-uml/.claude/worktrees/cor-full-search. Source code: `bbb-source/` (all paths in the row are relative to it). Read-only: do NOT modify any file. Do not read `findings/`, `REVERSE_ENGINEERING_LOG.md`, `prompts/` or `plans/`; judge only from the code, the detection skill and the row file.

Detection skill: `.claude/skills/detect-singleton/SKILL.md` (read it first).
Row file: `/home/joaolfern/.claude/jobs/db11cea9/tmp/aud/singleton-A13.txt`. Line 1 names the section; line 2 is the row, verbatim. Findings columns: `Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram`; Rejected columns: `Candidate | Pattern | Reason | Evidence`. If the row groups several classes, audit only the first class named and say so.

Instructions:
1. Open every cited location and enough surrounding code to judge it (re-run cited greps). Check also the deliberate vs language-imposed label.
2. Check the claimed verdict (confidence, or rejection) against the skill's signals, reject rules and confidence levels.
3. Check whether the stated reason is true for this specific class, not just plausible.
4. Return exactly one result, with full `path:line` evidence relative to `bbb-source/`:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason does not match the code.
   - `verdict-wrong`: the code contradicts the classification.
   - `evidence-invalid`: a citation does not show what the row claims.
Format: first line `RESULT: <one of the four>`, then the explanation (at most ~10 lines), then an `Evidence:` list.

---
Content of the row file `/home/joaolfern/.claude/jobs/db11cea9/tmp/aud/singleton-A13.txt` at dispatch (verbatim):

Findings
| Singleton, language-imposed (ES module instance of a module-private class) | `MeetingStaticDataStore` (bigbluebutton-html5) | state: meeting static data; clients: 7 importers | class `bigbluebutton-html5/imports/ui/core/singletons/meetingStaticData.ts:3`; state `:4`; `export default new` `:37`; clients: `bigbluebutton-html5/imports/ui/components/join-handler/presenceManager/component.tsx:229`, `bigbluebutton-html5/imports/ui/components/audio/audio-graphql/audio-controls/input-stream-live-selector/service.ts:58`; `grep -rn "new MeetingStaticDataStore("` → only `:37` | confirmed (language-imposed) | no | — |
