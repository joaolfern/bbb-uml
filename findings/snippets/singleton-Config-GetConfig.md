# Singleton — `Config` / `config.GetConfig()` (finding, probable)

Finding: [singleton.md](../singleton.md), row `Config` / `config.GetConfig()` (bbb-graphql-middleware). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-graphql-middleware/config/Config.go:14-17`, `:24`

Singleton: unexported package variables hold the instance and a `sync.Once`; the type `Config` itself is exported.

```go
var (
	instance *Config
	once     sync.Once
)
// ... (lines 18-23 omitted)
type Config struct {
```

### 2. `bbb-graphql-middleware/config/Config.go:65-71`, `:96-97`

Access point: `GetConfig()` creates and loads the instance once (`once.Do`, thread-safe) and returns the same pointer afterwards.

```go
func GetConfig() *Config {
	once.Do(func() {
		instance = &Config{}
		instance.loadConfigs()
	})
	return instance
}
	// ... (lines 72-95 omitted)
	// Update the singleton instance with the merged config
	*instance = configDefault
```

### 3. `bbb-graphql-middleware/internal/bbb_web/client.go:15`

Client: reads the shared configuration through the access point.

```go
var authHookUrl = config.GetConfig().AuthHook.Url
```

### 4. `bbb-graphql-middleware/internal/akka_apps/client.go:13`

Client: another package doing the same.

```go
var sessionVarsHookUrl = config.GetConfig().SessionVarsHook.Url
```
