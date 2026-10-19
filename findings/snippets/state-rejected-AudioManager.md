# State (rejected) — `AudioManager.bridge` (presented rejected candidate)

Finding: [state.md](../state.md), Rejected Candidates row `AudioManager.bridge`. Rejection: Strategy, not State — the bridge is chosen once from configuration and never replaced as the call state changes. Code extracted verbatim with `sed -n` from the repository on 2026-10-19; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/audio/container.jsx:171-174`

Configuration: the container takes both bridge names from `meeting.audioBridge` (the same value for both slots when it is set).

```jsx
  const bridges = {
    fullAudioBridge: meeting?.audioBridge ?? defaultFullAudioBridge,
    listenOnlyBridge: meeting?.audioBridge ?? defaultListenOnlyBridge,
  };
```

### 2. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:369`

The single call site of `loadBridges`, inside `init`.

```javascript
    this.loadBridges(bridges, userData);
```

### 3. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:387-442`

Chosen once: a `switch` on the configured name picks the bridge class, and the instances are created a single time; equal names share one instance.

```javascript
  loadBridges(bridges, userData) {
    // Bridges can only be loaded once
    if (this.fullAudioBridge && this.listenOnlyBridge) return;
    // ... (lines 390-395 omitted)
    switch (fullAudioBridge) {
      case 'bbb-webrtc-sfu':
      case 'fullaudio':
        FullAudioBridge = SFUAudioBridge;
        break;
      case 'livekit':
        FullAudioBridge = LiveKitAudioBridge;
        break;
      case 'sip':
        FullAudioBridge = SIPBridge;
        break;
    // ... (lines 407-435 omitted: default case; the same switch for listenOnlyBridge)
    this.fullAudioBridge = new FullAudioBridge(userData);

    if (fullAudioBridge === listenOnlyBridge) {
      this.listenOnlyBridge = this.fullAudioBridge;
    } else {
      this.listenOnlyBridge = new ListenOnlyBridge(userData);
    }
```

### 4. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:1227-1229`

The getter only selects one of the two fixed slots with a flag; no state object is swapped.

```javascript
  get bridge() {
    return this.isListenOnly ? this.listenOnlyBridge : this.fullAudioBridge;
  }
```
