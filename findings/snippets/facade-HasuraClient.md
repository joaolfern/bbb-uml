# Facade — `hasura.HasuraClient` (finding, probable)

Finding: [facade.md](../facade.md), row `hasura.HasuraClient` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-graphql-middleware/internal/websrv/connhandler.go:194`

Client: the browser connection handler, the only client, opens the Hasura side with one call.

```go
						hasura.HasuraClient(thisBrowserConnection)
```

### 2. `bbb-graphql-middleware/internal/hasura/client.go:30-104`

Facade function: `HasuraClient` dials Hasura itself (its own logic is connection setup only).

```go
func HasuraClient(
	// ... (lines 31-95 omitted)
	hasuraWsConn, _, err := websocket.Dial(hasuraConnectionContext, hasuraEndpoint, &dialOptions)
	// ... (lines 97-103 omitted)
	thisConnection.Websocket = hasuraWsConn
```

### 3. `bbb-graphql-middleware/internal/hasura/client.go:110-122`

Facade function: it then delegates to the writer and reader goroutines and waits for both.

```go
	var wg sync.WaitGroup
	wg.Add(2)
	// ... (lines 112-115 omitted)
	go writer.HasuraConnectionWriter(&thisConnection, &wg, browserConnection.ConnectionInitMessage)
	// ... (lines 117-118 omitted)
	go reader.HasuraConnectionReader(&thisConnection, &wg)
	// ... (lines 120-121 omitted)
	wg.Wait()
```

### 4. `bbb-graphql-middleware/internal/hasura/conn/writer/writer.go:14-48`

Subsystem: `HasuraConnectionWriter` (browser to Hasura) imports only `config` and `common`, so no back-dependency.

```go
	"bbb-graphql-middleware/config"
	"bbb-graphql-middleware/internal/common"
// ... (lines 16-47 omitted)
func HasuraConnectionWriter(hc *common.HasuraConnection, wg *sync.WaitGroup, initMessage []byte) {
```

### 5. `bbb-graphql-middleware/internal/hasura/conn/reader/reader.go:14-25`

Subsystem: `HasuraConnectionReader` (Hasura to browser) pulls in `retransmiter` and `msgpatch`; no import of `hasura`.

```go
	"bbb-graphql-middleware/internal/common"
	"bbb-graphql-middleware/internal/hasura/retransmiter"
	"bbb-graphql-middleware/internal/msgpatch"
// ... (lines 17-24 omitted)
func HasuraConnectionReader(hc *common.HasuraConnection, wg *sync.WaitGroup) {
```
