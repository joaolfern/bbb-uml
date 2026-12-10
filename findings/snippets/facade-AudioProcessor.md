# Facade — `AudioProcessor` (finding)

Finding: [facade.md](../facade.md), row `BigBlueButton::AudioProcessor` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/presentation/scripts/process/presentation.rb:84`

Client: the presentation process script calls one facade method to get the meeting audio.

```ruby
    BigBlueButton::AudioProcessor.process(raw_archive_dir, "#{target_dir}/audio")
```

### 2. `record-and-playback/podcast/scripts/process/podcast.rb:74`

Client: the podcast process script makes the same single call.

```ruby
    BigBlueButton::AudioProcessor.process("#{raw_archive_dir}", "#{target_dir}/audio")
```

### 3. `record-and-playback/core/lib/recordandplayback/generators/audio_processor.rb:36-50`

Facade method, first half: `process` builds the audio EDL, dumps it and merges deskshare audio, all by calls into the subsystem modules.

```ruby
    def self.process(archive_dir, file_basename)
      # ... (lines 37-41 omitted)
      audio_edl = BigBlueButton::AudioEvents.create_audio_edl(events, archive_dir)
      BigBlueButton::EDL::Audio.dump(audio_edl)
      # ... (lines 44-46 omitted)
      if BigBlueButton::Events.screenshare_has_audio?(events, deskshare_dir)
        BigBlueButton.logger.info('AudioProcessor.process: processing Deskshare audio...')
        deskshare_audio_edl = BigBlueButton::AudioEvents.create_deskshare_audio_edl(events, deskshare_dir)
        audio_edl = BigBlueButton::EDL::Audio.merge(audio_edl, deskshare_audio_edl)
```

### 4. `record-and-playback/core/lib/recordandplayback/generators/audio_processor.rb:58-71`

Facade method, second half: it trims the EDL to the recording marks, renders it and encodes the result.

```ruby
      audio_edl = BigBlueButton::Events.edl_match_recording_marks_audio(
      # ... (lines 59-64 omitted)
      @audio_file = BigBlueButton::EDL::Audio.render(audio_edl, File.join(target_dir, 'recording'))
      # ... (lines 66-70 omitted)
      BigBlueButton::EDL.encode(@audio_file, nil, ogg_format, file_basename)
```

### 5. `record-and-playback/core/lib/recordandplayback/generators/audio.rb:28-31`

Subsystem: `AudioEvents` builds the audio EDL from events.xml.

```ruby
module BigBlueButton
    # ... (lines 29-30 omitted)
    def self.create_audio_edl(events, archive_dir)
```

### 6. `record-and-playback/core/lib/recordandplayback/generators/events.rb:30-1363`

Subsystem: `Events` answers queries about the recorded events.

```ruby
  module Events
    # ... (lines 31-1362 omitted)
    def self.screenshare_has_audio?(events, deskshare_dir)
```

### 7. `record-and-playback/core/lib/recordandplayback/edl/audio.rb:24-321`

Subsystem: `EDL::Audio` renders the EDL; its helpers are "private" only by comment.

```ruby
    module Audio
      # ... (lines 25-201 omitted)
      def self.render(edl, output_basename)
      # ... (lines 203-320 omitted)
      # The methods below should be considered private
```

### 8. `record-and-playback/core/lib/recordandplayback/edl.rb:24-29`

Subsystem: `EDL` encodes the rendered file.

```ruby
  module EDL
    # ... (lines 25-28 omitted)
    def self.encode(audio, video, format, output_basename, audio_offset = 0)
```
