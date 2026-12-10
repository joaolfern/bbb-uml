# Singleton — `redisClient` / `websrv.GetRedisConn()` (finding, probable)

Finding: [singleton.md](../singleton.md), row `redisClient` / `websrv.GetRedisConn()` (bbb-graphql-middleware). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-graphql-middleware/internal/websrv/rediscli.go:19-23`

Singleton by convention: an unexported package variable holding a go-redis client (third-party type with a public constructor), created eagerly.

```go
var redisClient = redis.NewClient(&redis.Options{
	Addr:     fmt.Sprintf("%s:%d", config.GetConfig().Redis.Host, config.GetConfig().Redis.Port),
	Password: config.GetConfig().Redis.Password,
	DB:       0,
})
```

### 2. `bbb-graphql-middleware/internal/websrv/rediscli.go:25-27`

Access point: returns the shared client.

```go
func GetRedisConn() *redis.Client {
	return redisClient
}
```

### 3. `bbb-graphql-middleware/internal/websrv/rediscli.go:50`

Client (`StartRedisListener`, same file): subscribes through the shared client.

```go
	subscriber := GetRedisConn().Subscribe(ctx, "from-akka-apps-redis-channel")
```

### 4. `bbb-graphql-middleware/internal/websrv/rediscli.go:211`

Client (`sendBbbCoreMsgToRedis`, same file): publishes through the shared client.

```go
	err = GetRedisConn().Publish(context.Background(), channelName, messageJSON).Err()
```
