# Singleton — `liveKitRoom` (finding, probable)

Finding: [singleton.md](../singleton.md), row `liveKitRoom` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/livekit/index.ts:1-2`, `:12`

Singleton (language-imposed) and access point: one LiveKit `Room` (third-party class with a public constructor) exported from a module evaluated once.

```ts
import {
  Room,
// ... (lines 3-11 omitted)
export const liveKitRoom: Room = new Room();
```

### 2. `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:24`

Client: the LiveKit audio bridge imports the shared room.

```ts
import { liveKitRoom, LK_FATAL_ERROR_EVENT } from '/imports/ui/services/livekit';
```

### 3. `bigbluebutton-html5/imports/ui/components/video-provider/livekit-camera-bridge/component.tsx:112`

Client: the camera bridge component uses the same room.

```tsx
  const connectionState = useConnectionState(liveKitRoom);
```
