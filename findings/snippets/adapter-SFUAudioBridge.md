# Adapter — `SFUAudioBridge` (finding)

Finding: [adapter.md](../adapter.md), row `SFUAudioBridge`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:624`, `:1227-1228`

Client: `AudioManager` calls `joinAudio` on whichever bridge its `bridge` getter returns, typed only by the `BaseAudioBridge` contract.

```js
      await this.bridge.joinAudio(callOptions, callStateCallback);
  // ... (lines 625-1226 omitted)
  get bridge() {
    return this.isListenOnly ? this.listenOnlyBridge : this.fullAudioBridge;
```

### 2. `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9`, `:43-45`

Target: the base class whose operations are stubs every bridge must override.

```js
export default class BaseAudioBridge {
  // ... (lines 10-42 omitted)
  joinAudio(options, callback) {
    console.error('The Bridge must implement joinAudio');
  }
```

### 3. `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:73`, `:89`

Adapter: extends the Target and keeps a field for the Adaptee `AudioBroker`, empty until a join.

```js
export default class SFUAudioBridge extends BaseAudioBridge {
    // ... (lines 74-88 omitted)
    this.broker = null;
```

### 4. `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:452-456`

Adapter (translation): `joinAudio(options, callback)` keeps the callback and hands the options on to broker start-up.

```js
  async joinAudio(options, callback) {
    this.callback = callback;
    this.reconnecting = false;

    return this._startBroker(options);
```

### 5. `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:424-428`, `:445`

Adapter (translation): the options move into the Adaptee constructor, then the parameterless `broker.joinAudio()` is called.

```js
        this.broker = new AudioBroker(
          Auth.authenticateURL(SFU_URL),
          role,
          brokerOptions,
        );
        // ... (lines 429-444 omitted)
        this.broker.joinAudio().catch(handleInitError);
```

### 6. `bigbluebutton-html5/imports/api/audio/client/bridge/sfu-audio-bridge.js:459-461`

Adapter (translation): `sendDtmf(tones)` is renamed to `broker.dtmf(tones)`.

```js
  sendDtmf(tones) {
    if (this.broker) {
      this.broker.dtmf(tones);
```

### 7. `bigbluebutton-html5/imports/ui/services/bbb-webrtc-sfu/audio-broker.js:11`, `:146`, `:252`

Adaptee: the project-owned SFU broker, with its own operation names.

```js
class AudioBroker extends BaseBroker {
  // ... (lines 12-145 omitted)
  joinAudio() {
  // ... (lines 147-251 omitted)
  dtmf(tones) {
```
