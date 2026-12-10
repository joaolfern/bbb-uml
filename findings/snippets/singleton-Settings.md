# Singleton — `Settings` (finding)

Finding: [singleton.md](../singleton.md), row `Settings` via `getSettingsSingletonInstance`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/settings/index.js:8-9`

Singleton: the class is not exported, so only its own module can call the constructor.

```js
class Settings {
  constructor(defaultValues = {}) {
```

### 2. `bigbluebutton-html5/imports/ui/services/settings/index.js:120-126`, `:128`

Access point: the module-level variable holds the instance; `getSettingsSingletonInstance()` creates it on the first call and returns the same one afterwards. The module exports only the getter.

```js
let SettingsSingleton = null;
export const getSettingsSingletonInstance = () => {
  if (!SettingsSingleton) {
    SettingsSingleton = new Settings(window.meetingClientSettings.public.app.defaultSettings);
  }
  return SettingsSingleton;
};
// ... (line 127 omitted)
export default getSettingsSingletonInstance;
```

### 3. `bigbluebutton-html5/imports/startup/client/intlAdapter.tsx:4`, `:26`

Client (1 of 8 drawn; the others are `audio/bridge/service`, `settings/service`, `useSettings`, `video-provider/service`, `notifications/service`, `user-list/service`, `whiteboard/container`): imports the getter and obtains the instance through it.

```tsx
import { getSettingsSingletonInstance } from '/imports/ui/services/settings';
  // ... (lines 5-25 omitted)
  const Settings = getSettingsSingletonInstance();
```
