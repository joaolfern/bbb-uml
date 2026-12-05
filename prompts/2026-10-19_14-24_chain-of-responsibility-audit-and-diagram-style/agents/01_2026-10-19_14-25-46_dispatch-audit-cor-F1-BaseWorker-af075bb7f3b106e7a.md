You are auditing one row of a reverse-engineering findings table for the BigBlueButton source code. Work independently and read-only.

Inputs:
- The row (with its table header) is copied verbatim below.
- Detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-chain-of-responsibility/SKILL.md (read it first).
- Repository root: /home/joaolfern/dev/joao/bbb-uml (all citations in the row are relative to it).

Rules:
- Read-only. Do not create, edit or move any file.
- Do not read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ except the detection skill file above (no findings, logs, diagrams, prompts or other skills).

Task:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (pattern classification and confidence) against the detection skill's signals, reject rules and confidence definitions.
3. Check whether the stated reason/description is true for this specific class or chain, not just plausible. Check each specific factual claim (who handles, who passes on, where it stops, assembly order, client call sites).
4. Return exactly one result:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason/description does not match the code (say which part).
   - `verdict-wrong`: the code contradicts the classification (pattern, framework-imposed label, or confidence level).
   - `evidence-invalid`: a citation does not show what the row claims (list each such citation and what it actually shows).
   Give a short explanation (at most ~150 words) and the `path:line` evidence you relied on. Also list any citation with a line offset, even if minor.

Row (Findings table):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Chain of Responsibility (deliberate, project-owned; processing-chain variant: each step handles its part and then passes on) | `BaseWorker` (record-and-playback Resque workers) | handler type `BaseWorker` (`perform` = run the step's block, then `schedule_next_step`); concrete handlers `ArchiveWorker` (runs `archive.rb`; escapes with `WorkerNoRecordHalt` when the meeting has no recording marks), `SanityWorker` (runs sanity script; a failed check escapes by raising), `CaptionsWorker` (runs `captions.rb`, passes on), `ProcessWorker` (runs `process/<format>.rb` + post scripts, passes on), `PublishWorker` (last configured step), `EventsWorker` (`single_step`, never passes on); link = `steps` map in `bigbluebutton.yml` resolved to a worker class at runtime; client = `rap-starter.rb` (knows only `ArchiveWorker`) | handler type: `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb:39`, `:51-68` (`perform`: `yield`, fail → raise `:56`, pass on `:58`, `WorkerHalt` stops `:59-61`); link + pass call: `:140-175` (successor looked up `:151-152`, class resolved `:171`, enqueued `:172`; disabled format skipped `:163-165`; end of chain `:157-158`); handlers: `record-and-playback/core/lib/recordandplayback/workers/archive_worker.rb:22`, `:25-61` (escape `:58`), `:72`; `record-and-playback/core/lib/recordandplayback/workers/sanity_worker.rb:22`, `:38`, `:61`; `record-and-playback/core/lib/recordandplayback/workers/captions_worker.rb:22`, `:25-41`, `:45`; `record-and-playback/core/lib/recordandplayback/workers/process_worker.rb:22`, `:25-72`, `:81-82`; `record-and-playback/core/lib/recordandplayback/workers/publish_worker.rb:24`, `:120`; `record-and-playback/core/lib/recordandplayback/workers/events_worker.rb:22`, `:96-97` (`single_step`); assembly and order: `record-and-playback/core/scripts/bigbluebutton.yml:52-63` (archive → sanity → captions → process:presentation → publish:presentation); clients: `record-and-playback/core/scripts/rap-starter.rb:84` (enqueues only `ArchiveWorker`), `record-and-playback/core/scripts/rap-enqueue.rb:77` (manual re-entry at any step) | confirmed | no | [chain-of-responsibility-BaseWorker.puml](../diagrams/design-patterns/chain-of-responsibility-BaseWorker.puml) |

(Ignore the Diagram column; do not open the diagram.)
