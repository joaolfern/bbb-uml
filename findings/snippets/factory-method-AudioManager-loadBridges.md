# Factory Method — `AudioManager.loadBridges` (finding, probable)

Finding: [factory-method.md](../factory-method.md), row `AudioManager` (method `loadBridges`, `Presented = no`, no diagram). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

Paths are relative to `bigbluebutton-html5/imports/`.

### 1. `ui/services/audio-manager/index.js:369`

Caller: `init` triggers the creation with the configured bridge names.

```js
    this.loadBridges(bridges, userData);
```

### 2. `ui/services/audio-manager/index.js:387-406`

Creator method `loadBridges`: picks the concrete product class from the configuration string (full audio shown; listen-only at `:416-426` is the same).

```js
  loadBridges(bridges, userData) {
    // ... (lines 388-395 omitted)
    switch (fullAudioBridge) {
      // ... (lines 397-400 omitted)
      case 'livekit':
        FullAudioBridge = LiveKitAudioBridge;
        break;
      case 'sip':
        FullAudioBridge = SIPBridge;
        break;
```

### 3. `ui/services/audio-manager/index.js:436-441`

Creation step of `loadBridges`: instantiates the chosen classes and stores them in fields (the method returns nothing).

```js
    this.fullAudioBridge = new FullAudioBridge(userData);
    // ... (lines 437-440 omitted)
      this.listenOnlyBridge = new ListenOnlyBridge(userData);
```

### 4. `ui/services/audio-manager/index.js:1227-1228`

Accessor `get bridge()`: hands out one of the created products.

```js
  get bridge() {
    return this.isListenOnly ? this.listenOnlyBridge : this.fullAudioBridge;
```

### 5. `ui/services/audio-manager/index.js:624`

Client (`AudioManager` itself): calls the base API on the product.

```js
      await this.bridge.joinAudio(callOptions, callStateCallback);
```

### 6. `api/audio/client/bridge/base.js:9-45`

Product `BaseAudioBridge`: a concrete base class; its core operations (e.g. `joinAudio`) are stubs, others are shared implementations.

```js
export default class BaseAudioBridge {
  // ... (lines 10-42 omitted)
  joinAudio(options, callback) {
    console.error('The Bridge must implement joinAudio');
  }
```

### 7. `api/audio/client/bridge/sfu-audio-bridge.js:73`, `sip.js:1139`, `livekit.ts:53`

Concrete products: the three bridges that `loadBridges` can instantiate.

```js
export default class SFUAudioBridge extends BaseAudioBridge {
export default class SIPBridge extends BaseAudioBridge {
export default class LiveKitAudioBridge extends BaseAudioBridge {
```
