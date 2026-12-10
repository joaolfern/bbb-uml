# Factory Method — `createStreamForTarget` (finding, probable)

Finding: [factory-method.md](../factory-method.md), row `createStreamForTarget` (`Presented = no`, no diagram). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

Paths are relative to `bigbluebutton-html5/imports/startup/client/logger/`.

### 1. `index.ts:54-65`

Client `generateLoggerStreams`: calls the factory per configured target, but annotates the result with concrete types.

```ts
export function generateLoggerStreams(config: ClientLog) {
  // ... (lines 55-56 omitted)
    stream: ConsoleRawStream | ServerLoggerStream,
  // ... (lines 58-64 omitted)
          { level, stream: createStreamForTarget(key as keyof ClientLog, { ...streamOptions, logByLevel: true }) },
```

### 2. `index.ts:27-51`

Creator (parameterized factory function): picks the stream class by `target`, then instantiates it; no declared return type.

```ts
export function createStreamForTarget(
  // ... (lines 28-41 omitted)
  switch (target) {
    case TARGET_EXTERNAL:
      Stream = ServerLoggerStream;
      // ... (lines 45-47 omitted)
      Stream = process.env.DETAILED_LOGS ? ConsoleStream : ConsoleFormattedStream;
  // ... (lines 49-50 omitted)
  return new Stream(options);
```

### 3. `index.ts:4`, `:8`, `ServerStream.ts:5`, `consoleStream.ts:24`

Concrete products: third-party `ConsoleFormattedStream`, project `ConsoleStream` (declared as `ConsoleFormattedStream`) and `ServerLoggerStream`; there is no project Product type.

```ts
import { ConsoleFormattedStream } from '@browser-bunyan/console-formatted-stream';
// ... (lines 5-7 omitted)
import ConsoleStream from './consoleStream';
export default class ServerLoggerStream extends ServerStream {
export default class ConsoleFormattedStream {
```
