# Adapter — `KurentoScreenshareBridge` (finding, probable)

Finding: [adapter.md](../adapter.md), row `KurentoScreenshareBridge`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/screenshare/service.js:16`, `:352`

Client: the screenshare service calls `share` on the duck-typed bridge variable (same client as the `LiveKitScreenshareBridge` row).

```js
let screenShareBridge = sfuScreenShareBridge;
    // ... (lines 17-351 omitted)
    await screenShareBridge.share(stream, onFail, contentType);
```

### 2. `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:38-41`

Adapter: implements the implicit bridge interface (no declared Target) and keeps a field for the Adaptee `ScreenshareBroker`.

```js
export default class KurentoScreenshareBridge {
  constructor() {
    this.role;
    this.broker;
```

### 3. `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:326`, `:380-387`

Adapter (translation): `share(stream, onFailure, contentType)` creates the broker with conference, user and meeting ids.

```js
  share(stream, onFailure, contentType) {
      // ... (lines 327-379 omitted)
      this.broker = new ScreenshareBroker(
        Auth.authenticateURL(SFU_URL),
        BridgeService.getConferenceBridge(),
        Auth.userID,
        Auth.meetingID,
        this.role,
        options,
      );
```

### 4. `bigbluebutton-html5/imports/api/screenshare/client/bridge/kurento.js:394`, `:405-407`, `:421`, `:424`

Adapter (translation): then the parameterless `broker.share()` is called; `stop()` goes through `_stop()` to `broker.stop()`.

```js
      this.broker.share().then(() => {
  // ... (lines 395-404 omitted)
  _stop() {
    if (this.broker) {
      this.broker.stop();
  // ... (lines 408-420 omitted)
  stop() {
    // ... (lines 422-423 omitted)
    this._stop();
```

### 5. `bigbluebutton-html5/imports/ui/services/bbb-webrtc-sfu/screenshare-broker.js:9`, `:59`

Adaptee: the project-owned SFU screenshare broker.

```js
class ScreenshareBroker extends BaseBroker {
  // ... (lines 10-58 omitted)
  async share () {
```

### 6. `bigbluebutton-html5/imports/api/screenshare/client/bridge/index.js:4`

Creation: one module-level instance per bridge.

```js
const sfuScreenShareBridge = new KurentoBridge();
```
