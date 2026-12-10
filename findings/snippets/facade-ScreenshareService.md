# Facade — `ScreenshareService` (finding)

Finding: [facade.md](../facade.md), row screenshare `service` module (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/actions-bar/screenshare/component.jsx:256`

Client: the screenshare button starts sharing with one facade call.

```jsx
                      shareScreen(isCameraAsContentBroadcasting, stopExternalVideoShare, amIPresenter, handleFailure);
```

### 2. `bigbluebutton-html5/imports/ui/components/video-preview/container.jsx:75`

Client: the video preview shares a camera as content through the same call.

```jsx
    ScreenShareService.shareScreen(
```

### 3. `bigbluebutton-html5/imports/ui/components/plugins-engine/ui-commands/screenshare/handler.tsx:22`

Client: the plugin command handler stops sharing through the facade.

```tsx
      screenshareHasEnded();
```

### 4. `bigbluebutton-html5/imports/ui/components/connection-status/service.js:213`

Client: the connection-status service reads screenshare stats through the facade.

```js
  const screenshareData = await ScreenshareService.getStats() || {};
```

### 5. `bigbluebutton-html5/imports/ui/components/actions-bar/screenshare/container.jsx:10-11`

Client: the screenshare button container reads broadcast state through the facade's hooks.

```jsx
  const screenIsBroadcasting = useIsScreenBroadcasting();
  const { screenIsShared: isScreenGloballyBroadcasting } = useIsScreenGloballyBroadcasting();
```

### 6. `bigbluebutton-html5/imports/ui/components/actions-bar/actions-dropdown/component.jsx:276`

Client: the actions dropdown stops sharing through the facade.

```jsx
            screenshareHasEnded();
```

### 7. `bigbluebutton-html5/imports/ui/components/notes/component.tsx:252`

Client: the notes component stops sharing through the facade.

```tsx
      if (isScreenBroadcasting) screenshareHasEnded();
```

### 8. `bigbluebutton-html5/imports/ui/components/breakout-room/breakout-room/service.ts:30`

Client: the breakout-room service stops sharing through the facade.

```ts
  return screenshareHasEnded();
```

### 9. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:16-24`

Facade: the module holds the active bridge and selects it (Kurento by default, or LiveKit).

```js
let screenShareBridge = sfuScreenShareBridge;
// ... (line 17 omitted)
export const setBridge = (bridgeName) => {
    // ... (lines 19-22 omitted)
    case 'livekit':
      screenShareBridge = liveKitScreenShareBridge;
```

### 10. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:321-352`

Facade method: `shareScreen` sequences the bridge service, `MediaStreamUtils` and the selected bridge.

```js
export const shareScreen = async (
      // ... (lines 322-339 omitted)
      stream = await BridgeService.getScreenStream(constraints);
      // ... (lines 341-347 omitted)
      MediaStreamUtils.stopMediaStreamTracks(stream);
    // ... (lines 349-351 omitted)
    await screenShareBridge.share(stream, onFail, contentType);
```

### 11. `bigbluebutton-html5/imports/api/screenshare/client/bridge/index.js:4-5`

Subsystem: the bridge index instantiates both bridges; only the facade imports it.

```js
const sfuScreenShareBridge = new KurentoBridge();
const liveKitScreenShareBridge = new LiveKitBridge();
```

### 12. `bigbluebutton-html5/imports/api/screenshare/client/bridge/service.js:24`

Subsystem: the bridge service acquires the screen stream.

```js
const getScreenStream = async (constraints) => {
```

### 13. `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:5`

Subsystem back-dependency: `KurentoScreenshareBridge` imports setters from the facade.

```js
import { setIsSharing, screenShareEndAlert, setOutputDeviceId } from '/imports/ui/components/screenshare/service';
```

### 14. `bigbluebutton-html5/imports/api/screenshare/client/bridge/livekit.ts:4-7`

Subsystem back-dependency: `LiveKitScreenshareBridge` imports setters from the facade.

```ts
import {
  screenShareEndAlert,
  setOutputDeviceId,
} from '/imports/ui/components/screenshare/service';
```
