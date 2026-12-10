# Singleton — `BigBlueButton.read_props` (finding, probable)

Finding: [singleton.md](../singleton.md), row `BigBlueButton.read_props` (record-and-playback). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/core/lib/recordandplayback.rb:41`, `:240-241`, `:246-247`, `:252-253`

Singleton (language-imposed) and access point: module state `@props`, loaded from YAML on the first call and memoized.

```ruby
module BigBlueButton
  # ... (lines 42-239 omitted)
  def self.read_props
    return @props if @props
    # ... (lines 242-245 omitted)
    filepath = File.join(BigBlueButton.rap_scripts_path, 'bigbluebutton.yml')
    @props = YAML::load(File.open(filepath))
    # ... (lines 248-251 omitted)
    @props
  end
```

### 2. `record-and-playback/core/lib/recordandplayback/workers/base_worker.rb:149`

Client: reads the shared configuration through the access point.

```ruby
        props = BigBlueButton.read_props
```

### 3. `record-and-playback/video/scripts/process/video.rb:44`

Client: an entry script doing the same.

```ruby
props = BigBlueButton.read_props
```

### 4. `record-and-playback/core/lib/recordandplayback/events_archiver.rb:27`

Bypass: loads its own copy of the same file instead of using the access point (one of 11 such places).

```ruby
  $bbb_props = YAML::load(File.open(File.expand_path('../../../scripts/bigbluebutton.yml', __FILE__)))
```
