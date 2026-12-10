# Singleton — `Auth` (finding)

Finding: [singleton.md](../singleton.md), row `Auth` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/auth/index.js:18-20`, `:79-81`

Singleton (language-imposed): a module-private class (not exported) holding the session credentials.

```js
class Auth {
  constructor() {
    this._loggedIn = makeVar(false);
  // ... (lines 21-78 omitted)
  get userID() {
    return this._userID;
  }
```

### 2. `bigbluebutton-html5/imports/ui/services/auth/index.js:253-254`

Access point: the module is evaluated once, so its default export is the only instance.

```js
const AuthSingleton = new Auth();
export default AuthSingleton;
```

### 3. `bigbluebutton-html5/imports/api/audio/client/bridge/livekit.ts:15`, `:91`

Client (1 of 8 drawn; the others are `audio/client/bridge/sfu-audio-bridge`, `audio/service`, `connection-manager`, `user-list/service`, `video-provider/service`, `whiteboard/service`, `logoutRouteHandler`): imports the shared instance and reads the user ID from it.

```ts
import Auth from '/imports/ui/services/auth';
    // ... (lines 16-90 omitted)
    return `${Auth.userID}|${clientSessionId}|audio|${deviceId || 'default'}`;
```
