# Chain of Responsibility — `ApiService.routes` (finding, probable)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row `ApiService.routes` (akka-bbb-fsesl) (`Presented = no`; framework-imposed: Pekko-HTTP route alternatives). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/Boot.scala:67-69`

Client: binds the HTTP server to the route chain, so every request enters it at the first alternative.

```scala
  val apiService = new ApiService(healthz)

  val bindingFuture = Http().bindAndHandle(apiService.routes, httpHost, httpPort)
```

### 2. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/ApiService.scala:19-32`

First concrete handler (a Pekko `Route`, the framework handler type) and the link: `path("healthz")` completes (stops) with 201 or 503; any other request is rejected and `~` passes it to the next alternative.

```scala
  def routes =
    path("healthz") {
      get {
        // ... (lines 22-24 omitted)
            if (res.isHealthy) {
              complete(StatusCodes.Created, HealthResponse(res.isHealthy))
            } else {
              complete(StatusCodes.ServiceUnavailable, HealthResponse(res.isHealthy))
      // ... (lines 29-31 omitted)
    } ~
```

### 3. `akka-bbb-fsesl/src/main/scala/org/bigbluebutton/ApiService.scala:33-39`

Last concrete handler: `path("status")` completes with 200; a request it rejects falls off the end of the chain.

```scala
      path("status") {
        get {
          // ... (lines 35-38 omitted)
              complete(StatusCodes.OK, response)
```
