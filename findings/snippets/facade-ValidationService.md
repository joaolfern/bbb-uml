# Facade — `ValidationService` (finding, probable)

Finding: [facade.md](../facade.md), row `ValidationService` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/controllers/ApiController.groovy:2299-2300`

Client: `ApiController`, the only client, validates every API request with one facade call.

```groovy
  private Map.Entry<String, String> validateRequest(ValidationService.ApiCall apiCall, HttpServletRequest request) {
    Map<String, String> violations = validationService.validate(apiCall, request)
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:24-93`

Facade method: `validate` sequences sanitizing, request construction, population and validation.

```java
public class ValidationService {
    // ... (lines 25-73 omitted)
    public Map<String, String> validate(ApiCall apiCall, HttpServletRequest servletRequest) {
        // ... (lines 75-77 omitted)
        params = sanitizeParams(params);
        // ... (lines 79-85 omitted)
        Request request = initializeRequest(apiCall, params, queryString, servletRequest);
            // ... (lines 87-91 omitted)
            request.populateFromParamsMap(params);
            violations = performValidation(request);
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:113-126`

Facade helper: `initializeRequest` builds the `GetChecksum` and the request class for the API call.

```java
    private Request initializeRequest(ApiCall apiCall, Map<String, String[]> params, String queryString, HttpServletRequest servletRequest) {
            // ... (lines 114-122 omitted)
            checksum = new GetChecksum(apiCall.getName(), checksumValue, queryString, servletRequest);
            request = switch (apiCall) {
                case CREATE -> new CreateMeeting(checksum, servletRequest);
                case JOIN -> new JoinMeeting(checksum, servletRequest);
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:67-71`

Facade: it owns the Jakarta `Validator`, which runs the constraint validators in `api/model/validator`.

```java
    private Validator validator;
        // ... (lines 68-69 omitted)
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/ValidationService.java:145-146`

Facade helper: `performValidation` runs the `Validator` on the request object.

```java
    private <R extends Request> Map<String, String> performValidation(R classToValidate) {
        Set<ConstraintViolation<R>> violations = validator.validate(classToValidate, ChecksumValidationGroup.class);
```

### 6. `bbb-common-web/src/main/java/org/bigbluebutton/api/model/shared/GetChecksum.java:8`

Subsystem: one of the `api.model` classes the facade builds.

```java
public class GetChecksum extends Checksum {
```

### 7. `bbb-common-web/src/main/java/org/bigbluebutton/api/model/validator/GetChecksumValidator.java:22`

Subsystem back-dependency (weak): a validator reaches the facade through `ServiceUtils`.

```java
        String securitySalt = ServiceUtils.getValidationService().getSecuritySalt();
```
