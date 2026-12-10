# Singleton — `common/singleton.ts` connection registry (finding)

Finding: [singleton.md](../singleton.md), row `common/singleton.ts` connection registry (bbb-shared-notes-server). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/common/singleton.ts:4-11`

Singleton (language-imposed): module-level maps and counter, created once when the module is evaluated; `connectionCounter` is module-private.

```ts
const connectionsMap = new Map<string, ConnectionInfo>();
const sessionTokenConnectionsMap = new Map<string, number>();
let connectionCounter = 0;

const nextConnectionKey = (): string => {
  connectionCounter += 1;
  return `BN-CONN-${String(connectionCounter).padStart(4, "0")}`;
};
```

### 2. `bbb-shared-notes-server/src/common/singleton.ts:13-17`

Access point: the exported bindings, shared by every importer.

```ts
export {
  connectionsMap,
  sessionTokenConnectionsMap,
  nextConnectionKey,
};
```

### 3. `bbb-shared-notes-server/src/hocuspocus/index.ts:2`, `:65-66`

Client: registers each new connection in the shared map.

```ts
import { connectionsMap, nextConnectionKey } from "../common/singleton";
    // ... (lines 3-64 omitted)
    const connectionKey = nextConnectionKey();
    connectionsMap.set(connectionKey, newConnection);
```

### 4. `bbb-shared-notes-server/src/express/handlers/sessionTokeConnectionLimiterHandler.ts:1`, `:19`

Client: counts connections per session token in the shared map (`redis/handler`, also drawn, removes entries from `connectionsMap`).

```ts
import { sessionTokenConnectionsMap } from "../../common/singleton";
  // ... (lines 2-18 omitted)
  sessionTokenConnectionsMap.set(sessionToken, currentNumberOfConnections + 1);
```
