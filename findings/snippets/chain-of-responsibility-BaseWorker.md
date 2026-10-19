# Chain of Responsibility — `BaseWorker` (presented example)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row `BaseWorker` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-19; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/core/scripts/rap-starter.rb:84`

Client: `rap-starter.rb` sends the recording only to the first handler, `ArchiveWorker`.

```ruby
  Resque.enqueue(BigBlueButton::Resque::ArchiveWorker, attrs)
```

### 2. `record-and-playback/core/lib/recordandplayback/workers/archive_worker.rb:22-58`

Concrete handler: runs its step inside `BaseWorker#perform` (`super do`) and escapes with `WorkerNoRecordHalt` when there is nothing to record.

```ruby
    class ArchiveWorker < BaseWorker
      # ... (lines 23-24 omitted)
      def perform
        super do
          # ... (lines 27-57 omitted)
          raise WorkerNoRecordHalt, "Meeting #{@full_id} had no recording marks" if norecord
```

### 3. `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb:51-61`

Handler method in the handler type: run the step (`yield`), stop on failure, pass on (`schedule_next_step`), or stop on `WorkerHalt`.

```ruby
      def perform
        @logger.info("Started worker #{@step_name} for #{@meeting_id}")
        success = yield
        @logger.info("Ended worker #{@step_name} for #{@meeting_id} with result #{success}")

        raise "Worker #{@step_name} for #{@meeting_id} failed with result #{success}" unless success

        schedule_next_step unless @single_step
      rescue WorkerHalt => e
        @logger.info(e.message)
        @logger.info("Ended worker #{@step_name} for #{@meeting_id} with worker halt. Following steps will not be run.")
```

### 4. `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb:151-172`

Pass-along call: look up the successor in the `steps` map, resolve its worker class by name and enqueue it.

```ruby
        next_step = props['steps']["#{@step_name}:#{@format_name}"]
        next_step = props['steps'][@step_name] if next_step.nil?
            # ... (lines 153-170 omitted)
            klass = Object.const_get("BigBlueButton::Resque::#{step_name.capitalize}Worker")
            ::Resque.enqueue(klass, opts)
```

### 5. `record-and-playback/core/scripts/bigbluebutton.yml:59-63`

Chain assembly: the `steps` map fixes the order archive → sanity → captions → process → publish.

```yaml
steps:
  archive: "sanity"
  sanity: "captions"
  captions: "process:presentation"
  "process:presentation": "publish:presentation"
```
