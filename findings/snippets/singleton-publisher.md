# Singleton — `publisher` Redis client (finding, probable)

Finding: [singleton.md](../singleton.md), row `publisher` Redis client (bbb-shared-notes-server). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/redis/publisher.ts:19`

Singleton (language-imposed): one Redis client created at module evaluation, not exported; `createClient` is a public third-party factory.

```ts
const publisher = createClient(options);
```

### 2. `bbb-shared-notes-server/src/redis/publisher.ts:33-38`, `:42`

Access point: the exported `publish` function uses the shared client.

```ts
const publish = (message: string) => {
  if (!publisher.isOpen) {
    logger.error('Publisher is not connected');
    return;
  }
  publisher.publish(channel, message);
// ... (lines 39-41 omitted)
export { publish };
```

### 3. `bbb-shared-notes-server/src/redis/sender.ts:1`, `:58`

Only direct client: imports `publish` and calls it after building the message envelope.

```ts
import { publish } from './publisher';
// ... (lines 2-57 omitted)
  publish(message);
```
