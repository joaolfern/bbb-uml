# Facade — `ApiService` (finding, probable)

Finding: [facade.md](../facade.md), row `ApiService` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:97-118`

Client: `Boot`, the only client, builds the facade from the three services and binds its routes to Pekko HTTP.

```scala
  val apiService = new ApiService(healthzService, meetingInfoService, userInfoService)
  // ... (lines 98-117 omitted)
  val bindingFuture = Http().bindAndHandle(apiService.routes, httpHost, httpPort)
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:68-75`

Facade: the `/healthz` route delegates to `HealthzService`.

```scala
class ApiService(healthz: HealthzService, meetingInfoz: MeetingInfoService, userInfoService: UserInfoService)
  // ... (lines 69-71 omitted)
  def routes =
    path("healthz") {
      get {
        val future = healthz.getHealthz()
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:102-105`

Facade: the `/analytics` route delegates to `MeetingInfoService`.

```scala
      path("analytics") {
            // ... (lines 103-104 omitted)
            val meetingAnalyticsFuture = meetingInfoz.getAnalytics(meetingId)
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:130-136`

Facade: the `/userInfo` route sequences three `UserInfoService` calls.

```scala
      path("userInfo") {
        (headerValueByName("x-session-token") & headerValueByName("user-agent")) { (sessionToken, userAgent) =>
          get {
            val entityFuture = userInfoService.getUserInfo(sessionToken).map {
              case ApiResponseSuccess(msg, userInfos: UserInfosApiMsg) =>
                val responseMap = userInfoService.generateResponseMap(userInfos)
                userInfoService.createHttpResponse(StatusCodes.OK, responseMap)
```

### 5. `akka-bbb-apps/src/main/scala/org/bigbluebutton/service/HealthzService.scala:37`

Subsystem: health check.

```scala
class HealthzService(system: ActorSystem) {
```

### 6. `akka-bbb-apps/src/main/scala/org/bigbluebutton/service/MeetingInfoService.scala:25`

Subsystem: meeting analytics.

```scala
class MeetingInfoService(system: ActorSystem, meetingInfoActor: ActorRef) {
```

### 7. `akka-bbb-apps/src/main/scala/org/bigbluebutton/service/UserInfoService.scala:20`

Subsystem: user info lookup by session token.

```scala
class UserInfoService(system: ActorSystem, bbbActor: ActorRef) {
```
