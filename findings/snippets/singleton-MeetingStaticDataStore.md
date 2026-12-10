# Singleton — `MeetingStaticDataStore` (finding)

Finding: [singleton.md](../singleton.md), row `MeetingStaticDataStore` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/singletons/meetingStaticData.ts:3-4`, `:18-23`

Singleton (language-imposed): a module-private class (not exported) holding the meeting static data.

```ts
class MeetingStaticDataStore {
  private data: MeetingStaticData | null = null;
  // ... (lines 5-17 omitted)
  getMeetingData(): MeetingStaticData {
    if (!this.data) {
      throw new Error('Meeting data is not initialized');
    }
    return this.data;
  }
```

### 2. `bigbluebutton-html5/imports/ui/core/singletons/meetingStaticData.ts:36-37`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
// Export the same instance everywhere
export default new MeetingStaticDataStore();
```

### 3. `bigbluebutton-html5/imports/ui/components/join-handler/presenceManager/component.tsx:18`, `:229`

Client (1 of 7 drawn; the others are `audio/audio-graphql/audio-controls/input-stream-live-selector/service`, `audio/service`, `connection-status/service`, `settings-loader`, `hooks/useMeeting`, `meeting-settings`): imports the shared instance and reads the stored data.

```tsx
import meetingStaticData from '/imports/ui/core/singletons/meetingStaticData';
  // ... (lines 19-228 omitted)
  const meetingStaticStore = meetingStaticData.getMeetingData();
```
