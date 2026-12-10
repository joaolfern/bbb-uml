# Singleton — `GlobalCacheLocks` (finding, probable)

Finding: [singleton.md](../singleton.md), row `GlobalCacheLocks` (bbb-graphql-middleware). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-graphql-middleware/internal/common/CustomCache.go:14-17`, `:19-23`

Shared type with an exported constructor: any package could build a second `CacheLocks`.

```go
type CacheLocks struct {
	locks map[uint64]*refMutex
	mutex sync.Mutex // Protects the 'locks' map
}
// ... (line 18 omitted)
func NewCacheLocks() *CacheLocks {
	return &CacheLocks{
		locks: make(map[uint64]*refMutex),
	}
}
```

### 2. `bbb-graphql-middleware/internal/common/CustomCache.go:7`

Singleton by convention and access point: an exported package variable, created eagerly at package initialisation.

```go
var GlobalCacheLocks = NewCacheLocks()
```

### 3. `bbb-graphql-middleware/internal/msgpatch/jsonpatch.go:35`

Client: locks through the shared variable.

```go
	common.GlobalCacheLocks.Lock(cacheKey)
```

### 4. `bbb-graphql-middleware/internal/hasura/conn/reader/reader.go:250-251`

Client: another package locking through the same variable.

```go
	common.GlobalCacheLocks.Lock(uint64(dataChecksum))
	defer common.GlobalCacheLocks.Unlock(uint64(dataChecksum))
```

### 5. `bbb-graphql-middleware/internal/common/StreamCursorUtils.go:38`

Client: same package, uses the variable directly.

```go
	GlobalCacheLocks.Lock(uint64(dataChecksum))
```
