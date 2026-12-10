# Strategy — `screenShareBridge` (finding, probable)

Finding: [strategy.md](../strategy.md), row `screenShareBridge` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/screenshare/container.jsx:122-125`

Client: the screenshare container passes the meeting's configured bridge name to the Context.

```jsx
    if (currentMeeting?.screenShareBridge) {
      setBridge(currentMeeting.screenShareBridge);
      setBridgeIsReady(true);
    }
```

### 2. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:16-25`

Context variable and point of choice: `setBridge` maps the name to one of the bridge singletons (default case omitted).

```js
let screenShareBridge = sfuScreenShareBridge;

export const setBridge = (bridgeName) => {
  switch (bridgeName) {
    case 'bbb-webrtc-sfu':
      screenShareBridge = sfuScreenShareBridge;
      break;
    case 'livekit':
      screenShareBridge = liveKitScreenShareBridge;
      break;
```

### 3. `bigbluebutton-html5/imports/api/screenshare/client/bridge/index.js:4-5`

Concrete strategy instances: one module singleton per bridge.

```js
const sfuScreenShareBridge = new KurentoBridge();
const liveKitScreenShareBridge = new LiveKitBridge();
```

### 4. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:352`, `:372`

Context delegates through the duck-typed bridge interface (2 of 5 operations shown).

```js
    await screenShareBridge.share(stream, onFail, contentType);
  // ... (lines 353-371 omitted)
  screenShareBridge.view(streamId, { hasAudio, outputDeviceId: options.outputDeviceId })
```

### 5. `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:38`, `:326`, `livekit.ts:154`, `:694`

Concrete strategies: no shared supertype; each implements `share` (and the other operations) by convention.

```js
export default class KurentoScreenshareBridge {
  // ... (lines 39-325 omitted)
  share(stream, onFailure, contentType) {
export default class LiveKitScreenshareBridge {
  // ... (lines 155-693 omitted)
  async share(stream: MediaStream, onFailure: (error: Error) => void, contentType: string): Promise<void> {
```

### 6. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:266`, `:336`

Why probable: the Context names a concrete strategy in its own behaviour code.

```js
  const isLiveKit = screenShareBridge?.bridgeName === 'livekit';
  // ... (lines 267-335 omitted)
      const isLiveKit = screenShareBridge.bridgeName === 'livekit';
```
