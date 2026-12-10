# Singleton — `BigBlueButton.logger` (finding, probable)

Finding: [singleton.md](../singleton.md), row `BigBlueButton.logger` (record-and-playback). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/core/lib/recordandplayback.rb:41`, `:77-79`

Singleton (language-imposed): module state `@logger` of `module BigBlueButton`; the public setter replaces the held object.

```ruby
module BigBlueButton
  # ... (lines 42-76 omitted)
  def self.logger=(log)
    @logger = log
  end
```

### 2. `record-and-playback/core/lib/recordandplayback.rb:84-90`

Access point: returns the held logger, creating a default one on the first call (lazy).

```ruby
  def self.logger
    return @logger if @logger

    logger = Journald::Logger.new('bbb-rap')
    logger.level = Logger::INFO
    @logger = logger
  end
```

### 3. `record-and-playback/presentation/scripts/process/presentation.rb:62-63`

Client (entry script): sets its own logger through the setter, then uses it.

```ruby
  BigBlueButton.logger = logger
  BigBlueButton.logger.info('Processing script presentation.rb')
```

### 4. `record-and-playback/core/lib/recordandplayback/edl/video.rb:46`

Client (library): uses whatever logger the module holds.

```ruby
        BigBlueButton.logger.debug "EDL Dump:"
```
