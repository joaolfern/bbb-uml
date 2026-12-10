# Strategy — `edl_apply_start_stop_events` (finding, probable)

Finding: [strategy.md](../strategy.md), row `edl_apply_start_stop_events` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/video/scripts/process/video.rb:196`, `:219`

Callers: the video processing script asks for the video and the audio variant (2 of 8 production calls shown).

```ruby
video_edl = BigBlueButton::Events.edl_match_recording_marks_video(video_edl, events, initial_timestamp, final_timestamp)
# ... (lines 197-218 omitted)
audio_edl = BigBlueButton::Events.edl_match_recording_marks_audio(audio_edl, events, initial_timestamp, final_timestamp)
```

### 2. `record-and-playback/core/lib/recordandplayback/generators/events.rb:779-783`

Point of choice: the video wrapper picks the video pair of Procs (the audio wrapper at `:752-756` picks the audio pair).

```ruby
    def self.edl_match_recording_marks_video(edl, events, start_time, end_time)
      edl_entry_offset = BigBlueButton::Events.edl_entry_offset_video
      edl_empty_entry = BigBlueButton::Events.edl_empty_entry_video
      return BigBlueButton::Events.edl_match_recording_marks(edl, events,
                      edl_entry_offset, edl_empty_entry, start_time, end_time)
```

### 3. `record-and-playback/core/lib/recordandplayback/generators/events.rb:869`, `:873`

Forwarder: `edl_match_recording_marks` passes the Procs on to the Context unchanged.

```ruby
    def self.edl_match_recording_marks(edl, events,
      # ... (lines 870-872 omitted)
      return BigBlueButton::Events.edl_apply_start_stop_events(edl, edl_entry_offset, edl_empty_entry, start_stop_events)
```

### 4. `record-and-playback/core/lib/recordandplayback/generators/events.rb:786`, `:790`, `:823`, `:842`

Context: receives the two Procs as parameters and calls them with `.call`, never naming audio or video.

```ruby
    def self.edl_apply_start_stop_events(edl, edl_entry_offset, edl_empty_entry, start_stop_events)
      # ... (lines 787-789 omitted)
      new_edl = [ edl_empty_entry.call ]
      # ... (lines 791-822 omitted)
        new_edl[output_i] = edl_entry_offset.call(edl[input_i], initial_trim)
        # ... (lines 824-841 omitted)
        new_edl[output_i] = edl_empty_entry.call
```

### 5. `record-and-playback/core/lib/recordandplayback/generators/events.rb:759-760`, `:773-774`

Concrete strategy (video pair): offsets and empties video EDL entries.

```ruby
    def self.edl_entry_offset_video
      proc do |edl_entry, offset|
      # ... (lines 761-772 omitted)
    def self.edl_empty_entry_video
      proc do
```

### 6. `record-and-playback/core/lib/recordandplayback/generators/events.rb:729-730`, `:746-747`

Concrete strategy (audio pair): offsets and empties audio EDL entries.

```ruby
    def self.edl_entry_offset_audio
      return Proc.new do |edl_entry, offset|
      # ... (lines 731-745 omitted)
    def self.edl_empty_entry_audio
      return Proc.new do
```
