# Adapter — `LiveKitScreenshareBridge` (finding, probable)

Finding: [adapter.md](../adapter.md), row `LiveKitScreenshareBridge`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:16`, `:227`, `:266`, `:352`

Client: the screenshare service calls the duck-typed bridge operations on the variable `screenShareBridge`, and also branches on the concrete bridge name.

```js
let screenShareBridge = sfuScreenShareBridge;
  // ... (lines 17-226 omitted)
  screenShareBridge.stop();
  // ... (lines 228-265 omitted)
  const isLiveKit = screenShareBridge?.bridgeName === 'livekit';
    // ... (lines 267-351 omitted)
    await screenShareBridge.share(stream, onFail, contentType);
```

### 2. `bigbluebutton-html5/imports/api/screenshare/client/bridge/livekit.ts:154-155`, `:179`

Adapter: implements the implicit bridge interface (no declared Target) and holds the Adaptee, the LiveKit `Room`.

```ts
export default class LiveKitScreenshareBridge {
  private readonly liveKitRoom: Room;
    // ... (lines 156-178 omitted)
    this.liveKitRoom = liveKitRoom;
```

### 3. `bigbluebutton-html5/imports/api/screenshare/client/bridge/livekit.ts:694`, `:766`, `:777`, `:782`

Adapter (translation): `share(stream, ...)` publishes each track as a screen-share source; `stop()` disables screen sharing on the local participant.

```ts
  async share(stream: MediaStream, onFailure: (error: Error) => void, contentType: string): Promise<void> {
          // ... (lines 695-765 omitted)
          return () => this.liveKitRoom.localParticipant.publishTrack(track, publishOptions);
  // ... (lines 767-776 omitted)
  async stop(): Promise<void> {
        // ... (lines 778-781 omitted)
        await this.liveKitRoom.localParticipant.setScreenShareEnabled(false);
```

### 4. `bigbluebutton-html5/imports/api/screenshare/client/bridge/livekit.ts:4-7`

Back-dependency: the adapter imports from its own client module.

```ts
import {
  screenShareEndAlert,
  setOutputDeviceId,
} from '/imports/ui/components/screenshare/service';
```

### 5. `bigbluebutton-html5/imports/api/screenshare/client/bridge/index.js:5`

Creation: one module-level instance per bridge.

```js
const liveKitScreenShareBridge = new LiveKitBridge();
```
