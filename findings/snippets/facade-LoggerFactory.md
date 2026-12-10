# Facade — `LoggerFactory` (finding)

Finding: [facade.md](../facade.md), row `LoggerFactory` / `logger` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/audio-manager/index.js:62`

Client: `AudioManager` logs through the facade's default export `logger`.

```js
    logger.warn({
```

### 2. `bigbluebutton-html5/imports/api/audio/client/bridge/sip.js:166`

Client: the SIP audio bridge logs through the same facade.

```js
          logger.info({
```

### 3. `bigbluebutton-html5/imports/ui/components/app/component.jsx:267`

Client: the `App` component logs through the same facade.

```jsx
      logger.info({
```

### 4. `bigbluebutton-html5/imports/ui/components/plugins-engine/utils.ts:9`

Client: the plugins engine asks the facade for a plugin logger.

```ts
  if (!overridePluginApi.logger) overridePluginApi.logger = logger.getPluginLogger(pluginName || '', loggerSettings);
```

### 5. `bigbluebutton-html5/imports/ui/components/common/error-boundary/component.jsx:125-126`

Client: `ErrorBoundary` reads and adds streams through the facade (it also calls `generateLoggerStreams` itself, an operation the facade does not offer).

```jsx
    if (logConfig && logger?.getStreams().length === 0) {
      generateLoggerStreams(logConfig).forEach((stream) => logger.addStream(stream));
```

### 6. `bigbluebutton-html5/imports/startup/client/logger/index.ts:112-122`

Facade: every `LoggerFactory` operation delegates to the unexported `BBBLogger` or the bunyan logger it returns.

```ts
class LoggerFactory {
  public static getPluginLogger(pluginName: string, loggerSettings: LoggerSettings) {
    return BBBLogger.createPluginLogger(pluginName, loggerSettings);
  // ... (lines 115-116 omitted)
  public static getLogger() {
    return BBBLogger.logger;
  // ... (lines 119-120 omitted)
  public static error(...args: any[]) {
    LoggerFactory.getLogger().error(...args as [any, ...any[]]);
```

### 7. `bigbluebutton-html5/imports/startup/client/logger/index.ts:150-152`

Facade: only the `LoggerFactory` alias is exported by default.

```ts
const logger = LoggerFactory;

export default logger;
```

### 8. `bigbluebutton-html5/imports/startup/client/logger/index.ts:72-80`

Subsystem: the unexported `BBBLogger` builds the logger with browser-bunyan `createLogger` and its streams.

```ts
class BBBLogger {
  // ... (lines 73-76 omitted)
  private static createLoggerFrom(loggerName: string, loggerConfig: ClientLog) {
    return createLogger({
      name: loggerName,
      streams: generateLoggerStreams(loggerConfig),
```

### 9. `bigbluebutton-html5/imports/startup/client/logger/index.ts:54-65`

Subsystem: `generateLoggerStreams` creates one stream per enabled target.

```ts
export function generateLoggerStreams(config: ClientLog) {
          // ... (lines 55-64 omitted)
          { level, stream: createStreamForTarget(key as keyof ClientLog, { ...streamOptions, logByLevel: true }) },
```

### 10. `bigbluebutton-html5/imports/startup/client/logger/index.ts:27`, `:42-51`

Subsystem: `createStreamForTarget` instantiates `ServerLoggerStream` or a console stream: the third-party `ConsoleFormattedStream` by default, the local one (`ConsoleStream`) only with `DETAILED_LOGS`.

```ts
export function createStreamForTarget(
  // ... (lines 28-41 omitted)
  switch (target) {
    // ... (line 43 omitted)
      Stream = ServerLoggerStream;
      // ... (lines 45-47 omitted)
      Stream = process.env.DETAILED_LOGS ? ConsoleStream : ConsoleFormattedStream;
  // ... (lines 49-50 omitted)
  return new Stream(options);
```
