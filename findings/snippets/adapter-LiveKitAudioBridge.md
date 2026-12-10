# Adapter — `LiveKitAudioBridge` (finding)

Finding: [adapter.md](../adapter.md), row `LiveKitAudioBridge`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:624`, `:720`, `:1227-1228`

Client: `AudioManager` calls `joinAudio` / `exitAudio` on whichever bridge its `bridge` getter returns, typed only by the `BaseAudioBridge` contract.

```js
      await this.bridge.joinAudio(callOptions, callStateCallback);
    // ... (lines 625-719 omitted)
    return this.bridge.exitAudio();
  // ... (lines 721-1226 omitted)
  get bridge() {
    return this.isListenOnly ? this.listenOnlyBridge : this.fullAudioBridge;
```

### 2. `bigbluebutton-html5/imports/api/audio/client/bridge/base.js:9`, `:39-45`

Target: the base class whose operations are stubs every bridge must override.

```js
export default class BaseAudioBridge {
  // ... (lines 10-38 omitted)
  exitAudio() {
    console.error('The Bridge must implement exitAudio');
  }

  joinAudio(options, callback) {
    console.error('The Bridge must implement joinAudio');
  }
```

### 3. `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:53`, `:60`, `:102`

Adapter: extends the Target and holds the Adaptee, the LiveKit `Room` (shared module instance) in a field.

```ts
export default class LiveKitAudioBridge extends BaseAudioBridge {
  // ... (lines 54-59 omitted)
  private readonly liveKitRoom: Room;
    // ... (lines 61-101 omitted)
    this.liveKitRoom = liveKitRoom;
```

### 4. `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:1134`, `:1277`, `:1459-1461`

Adapter (translation): joining publishes the microphone track through `localParticipant.publishTrack` (`joinAudio` calls `publish`), exiting disables the microphone and unpublishes.

```ts
  private publish(inputStream: MediaStream | null, force = false): Promise<void> {
            // ... (lines 1135-1276 omitted)
            return this.liveKitRoom.localParticipant.publishTrack(track, publishOptions);
  // ... (lines 1278-1458 omitted)
  exitAudio(): Promise<boolean> {
    return this.liveKitRoom.localParticipant.setMicrophoneEnabled(false)
      .then(() => this.unpublish())
```

### 5. `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:213-214`

Adapter (translation back): when the LiveKit SDK calls settle (e.g. `exitAudio`'s `finally`, `:1488`), the outcome is reported to the client in the Target's call-state vocabulary.

```ts
  private audioEnded(): void {
    this.callback({ status: this.baseCallStates.ended, bridge: this.bridgeName });
```

### 6. `bigbluebutton-html5/imports/ui/services/livekit/index.ts:12`

Adaptee: the third-party `livekit-client` `Room`, created once in a module.

```ts
export const liveKitRoom: Room = new Room();
```
