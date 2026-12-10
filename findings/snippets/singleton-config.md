# Singleton — `config` module (finding)

Finding: [singleton.md](../singleton.md), row `config` module (bbb-shared-notes-server). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/config/index.ts:30-32`, `:39-40`

Factory (not exported): loads the YAML configuration.

```ts
function loadConfig(): AppSettings {
  const defaultPath = existsSync(PRODUCTION_DEFAULT_PATH) ? PRODUCTION_DEFAULT_PATH : DEV_DEFAULT_PATH;
  const config = load(readFileSync(defaultPath, 'utf8')) as AppSettings;
  // ... (lines 33-38 omitted)
  return config;
}
```

### 2. `bbb-shared-notes-server/src/config/index.ts:42`

Singleton (language-imposed) and access point: the module is evaluated once, so `loadConfig()` runs once and its result is the one shared default export.

```ts
export default loadConfig();
```

### 3. `bbb-shared-notes-server/src/redis/publisher.ts:2`, `:7`

Client: imports the shared configuration and reads it.

```ts
import config from '../config';
// ... (lines 3-6 omitted)
const { publish: channels } = config.redis.channels;
```

### 4. `bbb-shared-notes-server/src/express/index.ts:5`, `:18`

Client: another importer reading the same value. The other drawn importers are `common/logger`, `exportDocumentToPdf`, `sessionTokeConnectionLimiterHandler`, `hocuspocus/extensions/postgresql`, `redis/handler`, `redis/subscriber` and `uploadPresentation`.

```ts
import config from "../config";
	// ... (lines 6-17 omitted)
	windowMs: (config.rateLimit.windowInSeconds as number) * 1000,
```
