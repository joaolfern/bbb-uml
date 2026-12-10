# Singleton — `ConnectionStatus` (finding)

Finding: [singleton.md](../singleton.md), row `ConnectionStatus` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/graphql/singletons/connectionStatus.ts:29-30`, `:270-272`

Singleton (language-imposed): a module-private class (not exported) holding the connection state as reactive vars.

```ts
class ConnectionStatus {
  private connected = makeVar(false);
  // ... (lines 31-269 omitted)
  public getConnectedStatusVar() {
    return this.connected;
  }
```

### 2. `bigbluebutton-html5/imports/ui/core/graphql/singletons/connectionStatus.ts:320-322`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
const connectionStatus = new ConnectionStatus();

export default connectionStatus;
```

### 3. `bigbluebutton-html5/imports/ui/components/whiteboard/container.jsx:52`, `:256`

Client (1 of 8 drawn; the others are `connection-manager`, `connection-status/service`, `livekit`, `video-provider/hooks`, `nav-bar/container`, `chat/chat-graphql/chat-message-form`, `actions-bar/container`): imports the shared instance and subscribes to its connected flag.

```jsx
import connectionStatus from '/imports/ui/core/graphql/singletons/connectionStatus';
  // ... (lines 53-255 omitted)
  const connectedStatus = useReactiveVar(connectionStatus.getConnectedStatusVar());
```
