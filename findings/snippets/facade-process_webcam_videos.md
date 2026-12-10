# Facade — `BigBlueButton.process_webcam_videos` (finding, probable)

Finding: [facade.md](../facade.md), row `BigBlueButton.process_webcam_videos` / `process_deskshare_videos` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `record-and-playback/presentation/scripts/process/presentation.rb:233-242`

Client: the presentation process script, the only client, calls each facade function once.

```ruby
      BigBlueButton.process_webcam_videos(target_dir, raw_archive_dir, webcam_width, webcam_height, webcam_framerate, presentation_props['audio_offset'], processed_audio_file, presentation_props['video_formats'], props['show_moderator_viewpoint'])
      # ... (lines 234-241 omitted)
      BigBlueButton.process_deskshare_videos(target_dir, raw_archive_dir, deskshare_width, deskshare_height, deskshare_framerate, presentation_props['video_formats'])
```

### 2. `record-and-playback/core/lib/recordandplayback/generators/video.rb:31-90`

Facade function: `process_webcam_videos` sequences EDL creation, trimming, dump, render and encode.

```ruby
  def BigBlueButton.process_webcam_videos(target_dir, raw_archive_dir, output_width, output_height, output_framerate, audio_offset, processed_audio_file, video_formats=['webm'], show_moderator_viewpoint=false)
    # ... (lines 32-39 omitted)
    webcam_edl = BigBlueButton::Events.create_webcam_edl(
                    events, raw_archive_dir, show_moderator_viewpoint)
    user_video_edl = BigBlueButton::Events.edl_match_recording_marks_video(
                    webcam_edl, events, start_time, end_time)
    BigBlueButton::EDL::Video.dump(user_video_edl)
    # ... (lines 45-49 omitted)
    user_video_file = BigBlueButton::EDL::Video.render(
      # ... (lines 51-89 omitted)
      filename = BigBlueButton::EDL::encode(
```

### 3. `record-and-playback/core/lib/recordandplayback/generators/video.rb:95-157`

Facade function: `process_deskshare_videos` runs the same kind of sequence for deskshare, ending in the same encode.

```ruby
  def BigBlueButton.process_deskshare_videos(target_dir, raw_archive_dir, output_width, output_height, output_framerate, video_formats=['webm'])
    # ... (lines 96-102 omitted)
    deskshare_edl = BigBlueButton::Events.create_deskshare_edl(
      # ... (lines 104-156 omitted)
      filename = BigBlueButton::EDL::encode(
```

### 4. `record-and-playback/core/lib/recordandplayback/generators/events.rb:30-779`

Subsystem: `Events` builds and trims the video EDL from events.xml.

```ruby
  module Events
    # ... (lines 31-178 omitted)
    def self.create_webcam_edl(events, archive_dir, show_moderator_viewpoint)
    # ... (lines 180-778 omitted)
    def self.edl_match_recording_marks_video(edl, events, start_time, end_time)
```

### 5. `record-and-playback/core/lib/recordandplayback/edl/video.rb:31-252`

Subsystem: `EDL::Video` renders the EDL into a video file.

```ruby
    module Video
      # ... (lines 32-251 omitted)
      def self.render(edl, layout, output_basename, threads = 2, layouts: nil)
```

### 6. `record-and-playback/core/lib/recordandplayback/edl.rb:24-29`

Subsystem: `EDL` encodes the rendered file.

```ruby
  module EDL
    # ... (lines 25-28 omitted)
    def self.encode(audio, video, format, output_basename, audio_offset = 0)
```
