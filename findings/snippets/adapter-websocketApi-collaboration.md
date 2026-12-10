# Adapter — `websocketApi.collaboration` (finding, probable)

Finding: [adapter.md](../adapter.md), row `websocketApi.collaboration`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/express/index.ts:102`

Client: the express-ws router calls the handler through the `WebsocketRequestHandler` signature.

```ts
  app.ws("/collaboration", websocketApi.collaboration);
```

### 2. `bbb-shared-notes-server/src/express/websocket-api.ts:1`, `:7-9`

Target: the express-ws `WebsocketRequestHandler` type, declared as the member type.

```ts
import { WebsocketRequestHandler } from "express-ws";
// ... (lines 2-6 omitted)
interface WebsocketApi {
  collaboration: WebsocketRequestHandler
}
```

### 3. `bbb-shared-notes-server/src/express/websocket-api.ts:13-15`, `:27`

Adapter: the function-valued member taking `(websocket, request)`; it also runs its own header validation and session-token limiter.

```ts
const websocketApi: WebsocketApi = {
  collaboration: async (websocket, request) => {
    const isHeaderValid = validateHeaderInformation(request.headers);
    // ... (lines 16-26 omitted)
    handleSessionTokenConnectionLimiter(websocket, sessionToken);
```

### 4. `bbb-shared-notes-server/src/express/websocket-api.ts:45`, `:47-49`, `:51-53`

Adapter (translation): the Node request becomes a Fetch-API `Request`, the connection is handed to Hocuspocus, and `ws` events are re-wired to the client connection.

```ts
    const webRequest = new Request(url.toString(), { headers: requestHeaders });
    // ... (line 46 omitted)
    // hocuspocus v4 no longer auto-wires WebSocket events in handleConnection.
    // We must manually forward message and close events to the ClientConnection.
    const clientConnection = hocuspocus.handleConnection(websocket, webRequest, context);
    // ... (line 50 omitted)
    websocket.on('message', (data: Buffer) => {
      clientConnection.handleMessage(new Uint8Array(data));
    });
```

### 5. `bbb-shared-notes-server/src/express/websocket-api.ts:3`, `bbb-shared-notes-server/src/hocuspocus/index.ts:11`

Adaptee: the `Hocuspocus` instance, a module singleton imported rather than injected.

```ts
import hocuspocus from "../hocuspocus";
```

```ts
const hocuspocus = new Hocuspocus({
```
