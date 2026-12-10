# Deployment view — `view-deployment` (architecture)

Finding: [deployment.md](../deployment.md). Code extracted verbatim with `sed -n` from the repository on 2026-12-10; only the `... (lines X-Y omitted)` comments were added.

### 1. `build/packages-template/bbb-graphql-middleware/graphql.nginx:2`, `:8`

Entry: nginx is the only public node; it proxies the client's GraphQL WebSocket to the middleware on a local port.

```nginx
location /graphql {
	# ... (lines 3-7 omitted)
	proxy_pass         http://127.0.0.1:8378; #Graphql Middleware
```

### 2. `build/packages-template/bbb-graphql-middleware/bbb-graphql-middleware.service:13`

Execution environment: each server process is a systemd unit; the middleware is a native Go binary.

```ini
ExecStart=/usr/bin/bbb-graphql-middleware
```

### 3. `bbb-graphql-middleware/config/config.yml:30-31`, `:34-41`

Communication paths: the middleware reaches Redis, Hasura, graphql-actions, bbb-web and akka-apps by local host and port.

```yaml
redis:
  host: 127.0.0.1
# ... (lines 32-33 omitted)
hasura:
  url: ws://127.0.0.1:8185/v1/graphql
graphql-actions:
  url: http://127.0.0.1:8093
auth_hook:
  url: http://127.0.0.1:8090/bigbluebutton/connection/checkGraphqlAuthorization
session_vars_hook:
  url: http://127.0.0.1:8901/userInfo
```

### 4. `akka-bbb-apps/src/universal/conf/application.conf:38-40`, `:47-52`

Data stores: akka-apps connects to Redis and writes the `bbb_graphql` PostgreSQL database that Hasura serves.

```hocon
redis {
    host="127.0.0.1"
    port=6379
    // ... (lines 41-46 omitted)
    dataSourceClass = "org.postgresql.ds.PGSimpleDataSource"
        properties = {
            serverName = "127.0.0.1"
            portNumber = "5432"
            databaseName = "bbb_graphql"
            user = "bbb_core"
```

### 5. `akka-bbb-fsesl/src/universal/conf/application.conf:22-24`

External node: akka-fsesl is the only process that talks to FreeSWITCH, over the Event Socket.

```hocon
    esl {
        host="127.0.0.1"
        port=8021
```
