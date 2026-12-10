# Strategy — `BaseAudioBridge` (finding, probable)

Finding: [strategy.md](../strategy.md), row `BaseAudioBridge` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/audio/container.jsx:171-174`

Client: `AudioContainer` passes the configured bridge names (meeting `audioBridge` or the settings default) to the Context.

```jsx
  const bridges = {
    fullAudioBridge: meeting?.audioBridge ?? defaultFullAudioBridge,
    listenOnlyBridge: meeting?.audioBridge ?? defaultListenOnlyBridge,
  };
```

### 2. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:387-389`, `:396-399`

Point of choice: `AudioManager.loadBridges` maps the configured name to a concrete bridge class, once per session (first of two `switch`es, 1 of 3 cases shown; the listen-only `switch` at `:416` is identical).

```js
  loadBridges(bridges, userData) {
    // Bridges can only be loaded once
    if (this.fullAudioBridge && this.listenOnlyBridge) return;
    // ... (lines 390-395 omitted)
    switch (fullAudioBridge) {
      case 'bbb-webrtc-sfu':
      case 'fullaudio':
        FullAudioBridge = SFUAudioBridge;
```

### 3. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:436`, `:1227-1229`

Context: holds the chosen bridges in fields and exposes the active one through the `bridge` getter.

```js
    this.fullAudioBridge = new FullAudioBridge(userData);
  // ... (lines 437-1226 omitted)
  get bridge() {
    return this.isListenOnly ? this.listenOnlyBridge : this.fullAudioBridge;
  }
```

### 4. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:624`, `:720`

Context delegates joining and leaving to whichever bridge is active.

```js
      await this.bridge.joinAudio(callOptions, callStateCallback);
    // ... (lines 625-719 omitted)
    return this.bridge.exitAudio();
```

### 5. `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9`, `:43-45`

Strategy: abstract base; each operation only logs that the subclass must implement it.

```js
export default class BaseAudioBridge {
  // ... (lines 10-42 omitted)
  joinAudio(options, callback) {
    console.error('The Bridge must implement joinAudio');
  }
```

### 6. `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:73`, `livekit.ts:53`, `sip.js:1139`

Concrete strategies: the three bridges extend the base.

```js
export default class SFUAudioBridge extends BaseAudioBridge {
export default class LiveKitAudioBridge extends BaseAudioBridge {
export default class SIPBridge extends BaseAudioBridge {
```

### 7. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:886`

Why probable: the Context names a concrete strategy in its own behaviour (`onAudioExit`; also `isUsingLiveKit` at `:141`).

```js
    if (this.inputStream && this.bridge?.bridgeName !== 'livekit') {
```
