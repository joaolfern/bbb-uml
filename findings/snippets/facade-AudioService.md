# Facade — `AudioService` (finding, probable)

Finding: [facade.md](../facade.md), row `AudioService` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/raisehand-notifier/component.tsx:72`

Client: the raise-hand notifier plays a sound with one facade call.

```tsx
        AudioService.playAlertSound(getRaiseHandSoundUrl());
```

### 2. `bigbluebutton-html5/imports/ui/components/polling/service.ts:11`

Client: the polling service makes the same call.

```ts
  return AudioService.playAlertSound(
```

### 3. `bigbluebutton-html5/imports/ui/components/audio/service.js:2-13`

Facade: the module imports `AudioManager`, session `Storage`, the audio bridge service and the input-stream-live-selector mute toggles.

```js
import AudioManager from '/imports/ui/services/audio-manager';
// ... (line 3 omitted)
import Storage from '../../services/storage/session';
// ... (line 5 omitted)
import {
  getAudioConstraints,
  doGUM,
} from '/imports/api/audio/client/bridge/service';
import {
  toggleMuteMicrophone,
  toggleMuteMicrophoneSystem,
} from '/imports/ui/components/audio/audio-graphql/audio-controls/input-stream-live-selector/service';
```

### 4. `bigbluebutton-html5/imports/ui/components/audio/service.js:193-242`

Facade: the default export is mostly one-line delegations to `AudioManager`.

```js
export default {
  // ... (lines 194-196 omitted)
  exitAudio: () => AudioManager.exitAudio(),
  forceExitAudio: () => AudioManager.forceExitAudio(),
  transferCall: () => AudioManager.transferCall(),
  joinListenOnly: () => AudioManager.joinListenOnly(),
  joinMicrophone: (options) => AudioManager.joinMicrophone(options),
  // ... (lines 202-235 omitted)
  playAlertSound: (url) => AudioManager.playAlertSound(url),
  // ... (lines 237-241 omitted)
  getStats: () => AudioManager.getStats(),
```

### 5. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:71`

Subsystem: `AudioManager`.

```js
class AudioManager {
```

### 6. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:29-788`

Subsystem back-dependency: `AudioManager` imports and calls setters of the facade module.

```js
import {
  setUserSelectedMicrophone,
  setUserSelectedListenOnly,
} from '/imports/ui/components/audio/service';
        // ... (lines 33-786 omitted)
        setUserSelectedMicrophone(true);
        setUserSelectedListenOnly(false);
```

### 7. `bigbluebutton-html5/imports/utils/stats.js:104`

Bypass: a module calls `AudioManager.getStats` directly, which the facade also offers (one of 9 direct importers).

```js
    AudioManager.getStats().then((results) => {
```
