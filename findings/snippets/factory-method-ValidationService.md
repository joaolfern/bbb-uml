# Factory Method — `ValidationService` (presented example)

Finding: [factory-method.md](../factory-method.md), row `ValidationService` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-21; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:2299-2300`

External client: passes only an `ApiCall` value and never names a concrete request class.

```groovy
  private Map.Entry<String, String> validateRequest(ValidationService.ApiCall apiCall, HttpServletRequest request) {
    Map<String, String> violations = validationService.validate(apiCall, request)
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:86-93`

Client of the factory method: holds the result only through the Product type `Request`.

```java
        Request request = initializeRequest(apiCall, params, queryString, servletRequest);
        // ... (lines 87-91 omitted)
            request.populateFromParamsMap(params);
            violations = performValidation(request);
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:113-142`

Factory method (Creator `ValidationService`): declared return type `Request`, picks one concrete product per `ApiCall`.

```java
    private Request initializeRequest(ApiCall apiCall, Map<String, String[]> params, String queryString, HttpServletRequest servletRequest) {
        // ... (lines 114-123 omitted)
            request = switch (apiCall) {
                case CREATE -> new CreateMeeting(checksum, servletRequest);
                case JOIN -> new JoinMeeting(checksum, servletRequest);
                // ... (lines 127-136 omitted: 10 more cases)
                case GET_JOIN_URL -> new GetJoinUrl(servletRequest);
                case FEEDBACK -> new Feedback(servletRequest);
            };
        // ... (lines 140-141 omitted)
        return request;
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/Request.java:7`

Product: the interface the clients depend on.

```java
public interface Request<P extends Enum<P> & RequestParameters> {
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/model/request/CreateMeeting.java:13`, `GuestWait.java:16`

Concrete products (2 of 14 shown), under the two abstract branches of the Product.

```java
public class CreateMeeting extends RequestWithChecksum<CreateMeeting.Params> {
public class GuestWait extends RequestWithSession<GuestWait.Params>{
```
