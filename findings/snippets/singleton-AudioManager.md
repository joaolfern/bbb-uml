# Singleton — `AudioManager` (finding)

Finding: [singleton.md](../singleton.md), row `AudioManager` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`, `:88`, `:94-96`

Singleton (language-imposed): a module-private class (not exported) holding the reactive audio state.

```js
class AudioManager {
  // ... (lines 72-87 omitted)
  constructor() {
    // ... (lines 89-93 omitted)
    this.defineProperties({
      isMuted: makeVar(true),
      isConnected: makeVar(false),
```

### 2. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:1632-1633`

Access point: the module is evaluated once, so its default export is the only instance.

```js
const audioManager = new AudioManager();
export default audioManager;
```

### 3. `bigbluebutton-html5/imports/utils/stats.js:2`, `:104`

Client (1 of 8 drawn; the others are `settings/submenus/notification`, `audio/service`, `audio/audio-modal/container`, `audio/hooks/useAudioManagerStateSync`, `connection-status/service`, `livekit`, `screenshare/container`): imports the shared instance and calls it.

```js
import AudioManager from '/imports/ui/services/audio-manager';
    // ... (lines 3-103 omitted)
    AudioManager.getStats().then((results) => {
```
