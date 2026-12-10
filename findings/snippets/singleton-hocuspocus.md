# Singleton — `hocuspocus` server (finding, probable)

Finding: [singleton.md](../singleton.md), row `hocuspocus` server (bbb-shared-notes-server). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/hocuspocus/index.ts:1`, `:11-12`, `:103-105`

Singleton (language-imposed) and access point: the module is evaluated once, so its default export is the one Hocuspocus server; the class is third-party with a public constructor.

```ts
import { Hocuspocus } from "@hocuspocus/server";
// ... (lines 2-10 omitted)
const hocuspocus = new Hocuspocus({
  name: "bigbluebutton-hocuspocus",
// ... (lines 13-102 omitted)
});

export default hocuspocus;
```

### 2. `bbb-shared-notes-server/src/express/websocket-api.ts:3`

Client: imports the shared server.

```ts
import hocuspocus from "../hocuspocus";
```

### 3. `bbb-shared-notes-server/src/express/rest-api.ts:2`

Client: another importer of the same server.

```ts
import hocuspocus from "../hocuspocus";
```
